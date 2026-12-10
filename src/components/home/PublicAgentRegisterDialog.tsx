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

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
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
});

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  defaultMobile?: string;
  defaultRole?: (typeof ROLE_OPTIONS)[number]["value"];
  lockedRole?: boolean;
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
  const [otherQualification, setOtherQualification] = useState("");
  const [form, setForm] = useState({
    name: "",
    mobile: defaultMobile,
    age: "",
    education_qualification: "",
    panchayath_id: "",
    ward: "",
    role: defaultRole,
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

  const panchayathOptions = useMemo(
    () => panchayaths.map((p) => ({ value: p.id, label: p.name })),
    [panchayaths]
  );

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

      // 3. Insert into the dedicated agent_registration_applications table without parent hierarchy binding
      const { error } = await supabase.from("agent_registration_applications").insert({
        applicant_name: parsed.data.name,
        applicant_mobile: parsed.data.mobile,
        applicant_age: parseInt(parsed.data.age, 10),
        education_qualification: finalQualification,
        panchayath_id: parsed.data.panchayath_id,
        ward: parsed.data.ward,
        role: parsed.data.role,
        parent_agent_id: null,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Application Submitted!",
        description:
          "Your agent registration has been received. Our team will verify and activate your profile.",
      });

      setForm({
        name: "",
        mobile: "",
        age: "",
        education_qualification: "",
        panchayath_id: "",
        ward: "",
        role: defaultRole,
      });
      setOtherQualification("");
      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: "Submission failed",
        description: err.message || "Could not submit your application",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Become an Agent</DialogTitle>
          <DialogDescription>
            Submit your details to apply as a Pennyekart agent.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 py-2">
          {/* Role selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label>Role</Label>
              {lockedRole && (
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Selected from card
                </span>
              )}
            </div>
            {lockedRole ? (
              <div className="p-2 rounded-md bg-muted/60 border text-sm font-medium flex items-center justify-between">
                <span>{ROLE_LABELS[form.role] || form.role}</span>
              </div>
            ) : (
              <Select
                value={form.role}
                onValueChange={(v: any) => setForm({ ...form, role: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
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

          {/* Full Name */}
          <div>
            <Label>Full Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your name"
            />
          </div>

          {/* Mobile Number */}
          <div>
            <Label>Mobile Number (WhatsApp) *</Label>
            <Input
              value={form.mobile}
              onChange={(e) =>
                setForm({
                  ...form,
                  mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                })
              }
              placeholder="10-digit mobile number"
              maxLength={10}
            />
          </div>

          {/* Age & Education Qualification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                Age *
              </Label>
              <Input
                type="number"
                min={18}
                max={85}
                value={form.age}
                onChange={(e) =>
                  setForm({
                    ...form,
                    age: e.target.value.replace(/\D/g, "").slice(0, 2),
                  })
                }
                placeholder="e.g. 28"
              />
            </div>

            <div>
              <Label className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                Qualification *
              </Label>
              <Select
                value={form.education_qualification}
                onValueChange={(v) =>
                  setForm({ ...form, education_qualification: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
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
              <Label>Specify Qualification *</Label>
              <Input
                value={otherQualification}
                onChange={(e) => setOtherQualification(e.target.value)}
                placeholder="Enter your qualification"
                maxLength={60}
              />
            </div>
          )}

          {/* Panchayath */}
          <div>
            <Label>Panchayath *</Label>
            <SearchableSelect
              options={panchayathOptions}
              value={form.panchayath_id}
              onChange={(v) => setForm({ ...form, panchayath_id: v })}
              placeholder="Search & select panchayath..."
            />
          </div>

          {/* Ward */}
          <div>
            <Label>Ward *</Label>
            <Input
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
              placeholder="Ward number / name"
            />
          </div>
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
