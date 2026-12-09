import { supabase } from "@/integrations/supabase/client";

export type AgentRegistrationQuestionType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "phone"
  | "date"
  | "select"
  | "radio"
  | "checkbox"
  | "multi_text"
  | "bundle_text"
  | "yes_no";

export interface AgentRegistrationCampaign {
  id: string;
  title: string;
  description: string | null;
  target_role: string;
  role_name?: string;
  panchayath_id: string | null;
  panchayath_name?: string | null;
  is_active: boolean;
  created_at: string;
  application_count?: number;
}

export interface AgentRegistrationQuestion {
  id: string;
  campaign_id: string;
  question_text: string;
  question_type: AgentRegistrationQuestionType;
  options: unknown;
  is_required: boolean;
  sort_order: number;
}

export interface AgentRegistrationSubmission {
  id: string;
  campaign_id: string;
  applicant_name: string;
  applicant_mobile: string;
  panchayath_id: string;
  panchayath_name?: string | null;
  ward: string;
  parent_agent_id: string | null;
  parent_agent_name?: string | null;
  answers: Record<string, unknown>;
  status: "pending" | "approved" | "rejected" | string;
  admin_note: string | null;
  approved_agent_id: string | null;
  created_at: string;
  campaign?: { title: string; target_role: string };
}

export interface AgentRegistrationParentOption {
  id: string;
  name: string;
  role: string;
  role_name: string;
  ward: string;
}

export async function callAgentRegistrations<T>(
  body: Record<string, unknown>,
  adminToken?: string | null,
): Promise<T> {
  const { data, error } = await supabase.functions.invoke("agent-registrations", {
    body,
    headers: adminToken ? { "x-admin-token": adminToken } : {},
  });

  if (error) throw new Error(error.message || "Could not reach the registration service");
  if (data?.error) throw new Error(String(data.error));
  return data as T;
}