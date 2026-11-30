import { agentMayManageWardServices, mayManageWardServices } from "./authorization.ts";

Deno.test("ward services allow only verified administrator roles", () => {
  if (mayManageWardServices(false, ["member"])) throw new Error("Members must not manage ward services");
  if (mayManageWardServices(false, [])) throw new Error("Unauthenticated users must not manage ward services");
  if (!mayManageWardServices(true, [])) throw new Error("A verified admin session must be allowed");
  if (!mayManageWardServices(false, ["admin"])) throw new Error("Admins must be allowed");
  if (!mayManageWardServices(false, ["super_admin"])) throw new Error("Super admins must be allowed");
});

Deno.test("active Pennyekart agents can manage services only in their assigned Panchayaths", () => {
  const panchayathId = "panchayath-1";
  const allowedRoles = ["team_leader", "coordinator", "group_leader", "pro"];

  for (const role of allowedRoles) {
    if (!agentMayManageWardServices({
      role,
      panchayath_id: panchayathId,
      responsible_panchayath_ids: [],
      is_active: true,
    }, panchayathId)) {
      throw new Error(`${role} must manage services in their home Panchayath`);
    }
  }

  if (!agentMayManageWardServices({
    role: "team_leader",
    panchayath_id: "panchayath-home",
    responsible_panchayath_ids: [panchayathId],
    is_active: true,
  }, panchayathId)) throw new Error("Team leaders must manage services in an assigned Panchayath");

  if (!agentMayManageWardServices({
    role: "super_admin_partner",
    panchayath_id: "panchayath-home",
    responsible_panchayath_ids: [],
    is_active: true,
  }, panchayathId)) throw new Error("Super Admin partners must manage services across Panchayaths");

  if (agentMayManageWardServices({
    role: "coordinator",
    panchayath_id: "panchayath-home",
    responsible_panchayath_ids: [],
    is_active: true,
  }, panchayathId)) throw new Error("Agents outside the Panchayath scope must be rejected");

  if (agentMayManageWardServices({
    role: "pro",
    panchayath_id: panchayathId,
    responsible_panchayath_ids: [],
    is_active: false,
  }, panchayathId)) throw new Error("Inactive agents must be rejected");

  if (agentMayManageWardServices({
    role: "member",
    panchayath_id: panchayathId,
    responsible_panchayath_ids: [],
    is_active: true,
  }, panchayathId)) throw new Error("Non-agent roles must be rejected");
});