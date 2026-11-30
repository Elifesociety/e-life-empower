export function mayManageWardServices(validAdminSession: boolean, roles: readonly string[]): boolean {
  return validAdminSession || roles.includes("admin") || roles.includes("super_admin");
}

export interface WardServiceAgent {
  role: string;
  panchayath_id: string | null;
  responsible_panchayath_ids: readonly string[] | null;
  is_active: boolean;
}

const WARD_SERVICE_AGENT_ROLES = new Set([
  "super_admin_partner",
  "team_leader",
  "coordinator",
  "group_leader",
  "pro",
]);

export function agentMayManageWardServices(
  agent: WardServiceAgent | null,
  panchayathId: string,
): boolean {
  if (!agent?.is_active || !panchayathId || !WARD_SERVICE_AGENT_ROLES.has(agent.role)) return false;
  if (agent.role === "super_admin_partner") return true;
  return agent.panchayath_id === panchayathId ||
    (agent.responsible_panchayath_ids || []).includes(panchayathId);
}