import { mayManageWardServices } from "./authorization.ts";

Deno.test("ward services require an active verified administrator", () => {
  if (mayManageWardServices(false, ["member"])) throw new Error("Members must not manage ward services");
  if (mayManageWardServices(false, [])) throw new Error("Unauthenticated users must not manage ward services");
  if (!mayManageWardServices(true, [])) throw new Error("A verified admin session must be allowed");
  if (!mayManageWardServices(false, ["super_admin"])) throw new Error("Super admins must be allowed");
});