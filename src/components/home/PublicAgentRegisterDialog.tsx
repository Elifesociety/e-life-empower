import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { Loader2, GraduationCap, Calendar, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { getParentRole, isTopLevelRole } from "@/hooks/usePennyekartAgents";

const ROLE_OPTIONS = [
  { value: "super_admin_partner", label: "Super Admin / Business Partner" },
  { value: "team_leader", label: "Team Leader" },
  { value: "coordinator", label: "Coordinator" },
  { value: "group_leader", label: "Group Leader" },
  { value: "pro", label: "PRO" },
] as const;

const ROLE_LABELS: Record<string, string> = {
  super_admin_partner: "Super Admin / Business Partner",
  team_leader: "Team Leader",
  coordinator: "Coordinator",
  group_leader: "Group Leader",
  pro: "PRO",
};

const QUALIFICATION_OPTIONS = [
  "SSLC / 10th",
  "Plus Two / Higher Secondary",
  "Diploma / ITI",
  "Bachelor's Degree (Graduate)",
  "Master's Degree (Post Graduate)",
  "B.Ed / Teacher Training",
  "Professional Course",
  "Other",
] as const;

const schema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(100),
    mobile: z.string().trim().regex(/^\d{10}$/, "Enter 10-digit mobile"),
    age: z
      .string()
      .trim()
      .min(1, "Age is required")
      .refine((v) => {
        const n = parseInt(v, 10);
        return !isNaN(n) && n >= 18 && n <= 85;
      }, "Age must be between 18 and 85"),
    education_qualification: z
      .string()
      .trim()
      .min(1, "Please select education qualification"),
    panchayath_id: z.string().uuid("Select panchayath"),
    ward: z.string().trim().min(1, "Ward required").max(20),
    role: z.enum([
      "super_admin_partner",
      "team_leader",
      "coordinator",
      "group_leader",
      "pro",
    ]),
    parent_agent_id: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v === "" ? null : v))
      .pipe(z.string().uuid().nullable().optional()),
  })
  .refine(
    (d) => isTopLevelRole(d.role as any) || !!d.parent_agent_id,
    {
      message: "Please select a parent (Reports To)",
      path: ["parent_agent_id"],
    }
  );

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  defaultMobile?: string;
  defaultRole?: (typeof ROLE_OPTIONS)[number]["value"];
  lockedRole?: boolean;
}

interface ParentAgent {
  id: string;
  name: string;
  role: string;
  ward: string;
  responsible_wards: string[] | null;
}

export function PublicAgentRegisterDialog({
  open,
  onOpenChange,
  defaultMobile = "",
  defaultRole = "pro",
  lockedRole = false,
}: Props) {
  const [panchayaths, setPanchayaths] = useState<{ id: string; name: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [parents, setParents] = useState<ParentAgent[]>([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [otherQualification, setOtherQualification] = useState("");
  const [form, setForm] = useState({
    name: "",
    mobile: defaultMobile,
    age: "",
    education_qualification: "",
    panchayath_id: "",
    ward: "",
    role: defaultRole,
    parent_agent_id: "" as string,
  });

  useEffect(() => {
    if (open) {
      setForm((f) => ({
        ...f,
        mobile: defaultMobile,
        role: defaultRole || f.role,
      }));
      setOtherQualification("");
      supabase
        .from("panchayaths")
        .select("id, name")
        .eq("is_active", true)
        .order("name")
        .then(({ data }) => setPanchayaths(data || []));
    }
  }, [open, defaultMobile, defaultRole]);

  // Auto-fetch potential parent agents based on role + panchayath + ward
  useEffect(() => {
    const parentRole = getParentRole(form.role);
    if (!parentRole || !form.panchayath_id) {
      setParents([]);
      setForm((f) => ({ ...f, parent_agent_id: "" }));
      return;
    }

    setLoadingParents(true);
    supabase
      .from("pennyekart_agents")
      .select("id, name, role, ward, responsible_wards")
      .eq("panchayath_id", form.panchayath_id)
      .eq("role", parentRole)
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => {
        const all = (data as ParentAgent[]) || [];
        let filtered = all;
        if (form.ward) {
          if (parentRole === "coordinator") {
            filtered = all.filter((a) =>
              (a.responsible_wards || []).includes(form.ward)
            );
          } else {
            filtered = all.filter((a) => a.ward === form.ward);
          }
        }
        setParents(filtered);
        setForm((f) => ({
          ...f,
          parent_agent_id: filtered.length === 1 ? filtered[0].id : "",
        }));
        setLoadingParents(false);
      });
  }, [form.role, form.panchayath_id, form.ward]);

  const panchayathOptions = useMemo(
    () => panchayaths.map((p) => ({ value: p.id, label: p.name })),
    [panchayaths]
  );

  const parentRole = getParentRole(form.role);

  const handleSubmit = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: "Invalid details",
        description: parsed.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const finalQualification =
      parsed.data.education_qualification === "Other" && otherQualification.trim()
        ? otherQualification.trim()
        : parsed.data.education_qualification;

    setSubmitting(true);
    try {
      // 1. Check duplicate mobile in agent_registration_applications
      const { data: dupApp } = await supabase
        .from("agent_registration_applications")
        .select("id, status")
        .eq("applicant_mobile", parsed.data.mobile)
        .in("status", ["pending", "approved"])
        .maybeSingle();

      if (dupApp) {
        toast({
          title: "Already submitted",
          description: `An application with this mobile number is already ${dupApp.status}.`,
          variant: "destructive",
        });
        return;
      }

      // 2. Also check if already an active hierarchy agent
      const { data: dupAgent } = await supabase
        .from("pennyekart_agents")
        .select("id")
        .eq("mobile", parsed.data.mobile)
        .eq("is_active", true)
        .limit(1);

      if (dupAgent && dupAgent.length > 0) {
        toast({
          title: "Already registered",
          description: "This mobile number is already an active agent in the hierarchy.",
          variant: "destructive",
        });
        return;
      }

      // 3. Insert into the dedicated agent_registration_applications table
      const { error } = await supabase.from("agent_registration_applications").insert({
        applicant_name: parsed.data.name,
        applicant_mobile: parsed.data.mobile,
        applicant_age: parseInt(parsed.data.age, 10),
        education_qualification: finalQualification,
        panchayath_id: parsed.data.panchayath_id,
        ward: parsed.data.ward,
        role: parsed.data.role,
        parent_agent_id: parsed.data.parent_agent_id || null,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Registration submitted",
        description: "Your application is saved and pending admin review.",
      });
      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: "Failed to register",
        description: err?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Become an Agent</DialogTitle>
          <DialogDescription>
            Register here — your application will be reviewed and approved by an admin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label htmlFor="reg-name">Full Name</Label>
            <Input
              id="reg-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </div>

          <div>
            <Label htmlFor="reg-mobile">Mobile</Label>
            <Input
              id="reg-mobile"
              type="tel"
              value={form.mobile}
              onChange={(e) =>
                setForm({ ...form, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })
              }
              placeholder="10-digit mobile"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="reg-age" className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                Age
              </Label>
              <Input
                id="reg-age"
                type="number"
                min={18}
                max={85}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="e.g. 28"
              />
            </div>

            <div>
              <Label className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                Education Qualification
              </Label>
              <Select
                value={form.education_qualification}
                onValueChange={(v) =>
                  setForm({ ...form, education_qualification: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select qualification" />
                </SelectTrigger>
                <SelectContent>
                  {QUALIFICATION_OPTIONS.map((q) => (
                    <SelectItem key={q} value={q}>
                      {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {form.education_qualification === "Other" && (
            <div>
              <Label htmlFor="reg-other-qualification">Specify Qualification</Label>
              <Input
                id="reg-other-qualification"
                value={otherQualification}
                onChange={(e) => setOtherQualification(e.target.value)}
                placeholder="Enter your qualification"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label>Preferred Role</Label>
              {lockedRole && (
                <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Selected from card
                </span>
              )}
            </div>
            {lockedRole ? (
              <div className="h-10 px-3 py-2 rounded-md border border-input bg-muted/40 text-sm font-medium flex items-center justify-between">
                <span>{ROLE_LABELS[form.role] || form.role}</span>
                <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded">
                  Locked
                </span>
              </div>
            ) : (
              <Select
                value={form.role}
                onValueChange={(v) =>
                  setForm({ ...form, role: v as typeof form.role, parent_agent_id: "" })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div>
            <Label>Panchayath</Label>
            <SearchableSelect
              options={panchayathOptions}
              value={form.panchayath_id}
              onValueChange={(v) =>
                setForm({ ...form, panchayath_id: v, parent_agent_id: "" })
              }
              placeholder="Select panchayath"
            />
          </div>

          <div>
            <Label htmlFor="reg-ward">Ward</Label>
            <Input
              id="reg-ward"
              value={form.ward}
              onChange={(e) =>
                setForm({ ...form, ward: e.target.value, parent_agent_id: "" })
              }
              placeholder="Ward number / name"
            />
          </div>

          {parentRole && (
            <div>
              <Label>Reports To ({ROLE_LABELS[parentRole]})</Label>
              <Select
                value={form.parent_agent_id}
                onValueChange={(v) => setForm({ ...form, parent_agent_id: v })}
                disabled={!form.panchayath_id || loadingParents}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      !form.panchayath_id
                        ? "Select panchayath first"
                        : loadingParents
                          ? "Loading..."
                          : parents.length === 0
                            ? `No ${ROLE_LABELS[parentRole]} found for this ward`
                            : `Select ${ROLE_LABELS[parentRole]}`
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {parents.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} — Ward {p.ward}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.panchayath_id && form.ward && !loadingParents && parents.length === 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  No active {ROLE_LABELS[parentRole]} is assigned to this panchayath/ward yet.
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
