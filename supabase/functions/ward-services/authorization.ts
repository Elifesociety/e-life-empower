export function mayManageWardServices(validAdminSession: boolean, roles: readonly string[]): boolean {
  return validAdminSession || roles.includes("admin") || roles.includes("super_admin");
}