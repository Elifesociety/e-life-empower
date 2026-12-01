import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { agentMayManageWardServices, mayManageWardServices, type WardServiceAgent } from "./authorization.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-token, x-samrabhaka-token, x-caller-mobile",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function parseAdminToken(token: string, signingSecret: string) {
  try {
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return null;
    const payloadText = atob(payloadB64);
    const payload = JSON.parse(payloadText);
    if (!payload?.admin_id || typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    const signedText = new TextEncoder().encode(payloadText + signingSecret);
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", signedText));
    const expectedSignature = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (signature !== expectedSignature) return null;
    return payload as { admin_id: string; exp: number };
  } catch {
    return null;
  }
}

async function verifyAdmin(db: ReturnType<typeof createClient>, adminToken: string | null, authorization: string | null, signingSecret: string) {
  if (adminToken) {
    const payload = await parseAdminToken(adminToken, signingSecret);
    if (!payload) return false;
    const { data } = await db
      .from("admins")
      .select("id")
      .eq("id", payload.admin_id)
      .eq("is_active", true)
      .maybeSingle();
    return mayManageWardServices(Boolean(data), []);
  }

  const bearer = authorization?.replace(/^Bearer\s+/i, "");
  if (!bearer) return false;
  const { data: userData, error: userError } = await db.auth.getUser(bearer);
  if (userError || !userData.user) return false;
  const { data: roles } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .in("role", ["admin", "super_admin"]);
  return mayManageWardServices(false, (roles || []).map((row) => row.role));
}

async function verifyAgentToken(
  db: ReturnType<typeof createClient>,
  token: string,
  signingSecret: string,
  legacySecret: string,
): Promise<WardServiceAgent | null> {
  try {
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return null;
    const payloadText = atob(payloadB64);
    const payload = JSON.parse(payloadText);
    if (typeof payload?.agent_id !== "string" || typeof payload.exp !== "number" || payload.exp < Date.now()) {
      return null;
    }

    const secrets = [...new Set([signingSecret, legacySecret].filter(Boolean))];
    let signatureValid = false;
    for (const secret of secrets) {
      const signedText = new TextEncoder().encode(payloadText + secret);
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", signedText));
      const expectedSignature = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
      if (signature === expectedSignature) {
        signatureValid = true;
        break;
      }
    }
    if (!signatureValid) return null;

    const { data, error } = await db
      .from("pennyekart_agents")
      .select("role, panchayath_id, responsible_panchayath_ids, is_active")
      .eq("id", payload.agent_id)
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) return null;
    return data as WardServiceAgent;
  } catch {
    return null;
  }
}

async function verifyAgentMobile(
  db: ReturnType<typeof createClient>,
  mobile: string,
): Promise<WardServiceAgent | null> {
  const normalizedMobile = mobile.replace(/\D/g, "");
  if (normalizedMobile.length < 10 || normalizedMobile.length > 15) return null;
  const { data, error } = await db
    .from("pennyekart_agents")
    .select("role, panchayath_id, responsible_panchayath_ids, is_active")
    .eq("mobile", normalizedMobile)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as WardServiceAgent;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return json({ error: "Service is not configured" }, 500);

  const db = createClient(supabaseUrl, serviceRoleKey);
  try {
    const body = await req.json().catch(() => null);
    if (!body || body.action !== "add") return json({ error: "Unsupported action" }, 400);

    const panchayathId = String(body.panchayath_id || "").trim();
    const adminAuthorized = await verifyAdmin(
      db,
      req.headers.get("x-admin-token"),
      req.headers.get("authorization"),
      serviceRoleKey,
    );
    if (!adminAuthorized) {
      const agentToken = req.headers.get("x-samrabhaka-token");
      const callerMobile = req.headers.get("x-caller-mobile");
      const agent = agentToken
        ? await verifyAgentToken(
          db,
          agentToken,
          Deno.env.get("SAMRABHAKA_TOKEN_SECRET") || serviceRoleKey,
          serviceRoleKey,
        )
        : callerMobile
          ? await verifyAgentMobile(db, callerMobile)
          : null;
      if (!agent) return json({ error: "Use the registered mobile session for an active agent or an administrator account to add a service." }, 401);
      if (!agentMayManageWardServices(agent, panchayathId)) {
        return json({ error: "Your agent account is not assigned to this Panchayath." }, 403);
      }
    }

    const wardNumber = String(body.ward_number || "").trim();
    const serviceCategory = String(body.service_category || "").trim();
    const title = String(body.title || "").trim();
    const contactName = String(body.contact_name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const details = String(body.details || "").trim();
    const validCategories = new Set(["delivery_staff", "community_service", "other"]);

    if (!panchayathId || !/^\d{1,3}$/.test(wardNumber)) return json({ error: "Choose a valid Panchayath ward." }, 400);
    if (!validCategories.has(serviceCategory)) return json({ error: "Choose a valid service type." }, 400);
    if (!title || title.length > 120) return json({ error: "Enter a service name under 120 characters." }, 400);
    if (mobile.length < 7 || mobile.length > 15) return json({ error: "Enter a valid contact mobile number." }, 400);
    if (contactName.length > 120 || details.length > 1000) return json({ error: "Contact name or details are too long." }, 400);

    const { data: panchayath, error: panchayathError } = await db
      .from("panchayaths")
      .select("id, ward")
      .eq("id", panchayathId)
      .eq("is_active", true)
      .maybeSingle();
    if (panchayathError || !panchayath) return json({ error: "Panchayath not found." }, 404);
    const wardCount = Number.parseInt(panchayath.ward || "", 10);
    if (!Number.isSafeInteger(wardCount) || Number(wardNumber) < 1 || Number(wardNumber) > wardCount) {
      return json({ error: "Ward number is outside this Panchayath's ward count." }, 400);
    }

    const { data, error } = await db
      .from("ward_services")
      .insert({
        panchayath_id: panchayathId,
        ward_number: wardNumber,
        service_category: serviceCategory,
        title,
        contact_name: contactName || null,
        mobile,
        details: details || null,
        is_active: true,
      })
      .select("id, service_category, title, contact_name, mobile, details")
      .single();

    if (error) return json({ error: "Could not save this ward service." }, 500);
    return json({ data });
  } catch {
    return json({ error: "Could not save this ward service." }, 500);
  }
});