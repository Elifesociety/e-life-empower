import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS } from "@/hooks/usePennyekartAgents";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  XCircle,
  Loader2,
  Search,
  Phone,
  Clock,
  RefreshCw,
  GraduationCap,
  Calendar,
  UserCheck,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface RegistrationApplication {
  id: string;
  applicant_name: string;
  applicant_mobile: string;
  applicant_age: number;
  education_qualification: string;
  panchayath_id: string;
  ward: string;
  role: string;
  parent_agent_id: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  panchayath?: { name: string } | null;
  parent_agent?: { name: string; role: string } | null;
}

export function AgentRegistrationsTab() {
  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [search, setSearch] = useState("");
  const [panchayathFilter, setPanchayathFilter] = useState("all");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectingApp, setRejectingApp] = useState<RegistrationApplication | null>(null);
  const [panchayaths, setPanchayaths] = useState<{ id: string; name: string }[]>([]);

  // Fetch from the dedicated agent_registration_applications table
  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("agent_registration_applications")
        .select(`
          *,
          panchayath:panchayaths(name),
          parent_agent:pennyekart_agents!parent_agent_id(name, role)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setApplications((data as any) || []);
    } catch (err: any) {
      toast.error("Failed to load registrations: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    supabase
      .from("panchayaths")
      .select("id, name")
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => setPanchayaths(data || []));
  }, []);
  // roleFilter
  const [roleFilter, setRoleFilter] = useState("all");
if (roleFilter !== "all" && app.role !== roleFilter) {
  return false;
}


  // Approve registration: stays permanently in the Approved tab, does NOT alter hierarchy
  const handleApprove = async (app: RegistrationApplication) => {
    setActionLoadingId(app.id);
    try {
      const { error } = await supabase
        .from("agent_registration_applications")
        .update({
          status: "approved",
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", app.id);

      if (error) throw error;

      toast.success(`${app.applicant_name} marked as Approved!`);
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status: "approved", reviewed_at: new Date().toISOString() } : a))
      );
    } catch (err: any) {
      toast.error("Approval failed: " + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject registration
  const handleConfirmReject = async () => {
    if (!rejectingApp) return;
    setActionLoadingId(rejectingApp.id);
    try {
      const { error } = await supabase
        .from("agent_registration_applications")
        .update({
          status: "rejected",
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", rejectingApp.id);

      if (error) throw error;

      toast.success(`Application for ${rejectingApp.applicant_name} has been rejected.`);
      setApplications((prev) =>
        prev.map((a) => (a.id === rejectingApp.id ? { ...a, status: "rejected", reviewed_at: new Date().toISOString() } : a))
      );
    } catch (err: any) {
      toast.error("Failed to reject application: " + err.message);
    } finally {
      setActionLoadingId(null);
      setRejectingApp(null);
    }
  };

  // Re-open/revert to pending
  const handleRevertToPending = async (app: RegistrationApplication) => {
    setActionLoadingId(app.id);
    try {
      const { error } = await supabase
        .from("agent_registration_applications")
        .update({
          status: "pending",
          reviewed_at: null,
        })
        .eq("id", app.id);

      if (error) throw error;

      toast.success(`Application for ${app.applicant_name} returned to Pending.`);
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status: "pending", reviewed_at: null } : a))
      );
    } catch (err: any) {
      toast.error("Failed to revert: " + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const counts = useMemo(() => {
    return {
      pending: applications.filter((a) => a.status === "pending").length,
      approved: applications.filter((a) => a.status === "approved").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
      all: applications.length,
    };
  }, [applications]);

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      if (activeTab !== "all" && app.status !== activeTab) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = app.applicant_name.toLowerCase().includes(q);
        const matchesMobile = app.applicant_mobile.includes(q);
        const matchesWard = app.ward.toLowerCase().includes(q);
        const matchesRole = (ROLE_LABELS[app.role] || app.role).toLowerCase().includes(q);
        if (!matchesName && !matchesMobile && !matchesWard && !matchesRole) return false;
      }

      if (panchayathFilter && panchayathFilter !== "all" && app.panchayath_id !== panchayathFilter) {
  return false;
}

      if (panchayathFilter !== "all" && app.panchayath_id !== panchayathFilter) {
        return false;
      }

      return true;
    });
  }, [applications, activeTab, search, panchayathFilter]);

  const panchayathOptions = useMemo(
    () => [
      { value: "all", label: "All Panchayaths" },
      ...panchayaths.map((p) => ({ value: p.id, label: p.name })),
    ],
    [panchayaths]
  );

  return (
    <div className="space-y-6">
      {/* Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          className={`cursor-pointer transition border-l-4 border-l-amber-500 ${
            activeTab === "pending" ? "ring-2 ring-amber-500/30" : ""
          }`}
          onClick={() => setActiveTab("pending")}
        >
          <CardContent className="pt-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Pending Review</p>
              <h3 className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{counts.pending}</h3>
            </div>
            <Clock className="w-8 h-8 text-amber-500/40" />
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition border-l-4 border-l-emerald-500 ${
            activeTab === "approved" ? "ring-2 ring-emerald-500/30" : ""
          }`}
          onClick={() => setActiveTab("approved")}
        >
          <CardContent className="pt-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Approved Registrations</p>
              <h3 className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{counts.approved}</h3>
            </div>
            <UserCheck className="w-8 h-8 text-emerald-500/40" />
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition border-l-4 border-l-slate-400 ${
            activeTab === "all" ? "ring-2 ring-slate-400/30" : ""
          }`}
          onClick={() => setActiveTab("all")}
        >
          <CardContent className="pt-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Submissions</p>
              <h3 className="text-2xl font-bold mt-1">{counts.all}</h3>
            </div>
            <Inbox className="w-8 h-8 text-muted-foreground/40" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
  {/* Search input */}
  <div className="relative flex-1">
    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
    <Input
      placeholder="Search by name, phone, ward..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="pl-9 text-sm"
    />
  </div>

  {/* Panchayath Filter */}
  <div className="w-full sm:w-60">
    <SearchableSelect
      value={panchayathFilter}
      onValueChange={(v) => setPanchayathFilter(v || "all")}
      options={panchayathOptions}
      placeholder="Filter by Panchayath"
      searchPlaceholder="Search panchayath..."
    />
  </div>

  {/* Role Filter */}
  <div className="w-full sm:w-56">
    <Select value={roleFilter} onValueChange={setRoleFilter}>
      <SelectTrigger className="h-10">
        <SelectValue placeholder="All Roles" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Roles</SelectItem>
        {Object.entries(ROLE_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
</div>

      {/* Main Table Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Agent Registration Applications</CardTitle>
              <CardDescription>
                Dedicated applicant records kept completely separate from the active Agent Hierarchy.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchApplications} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>

          {/* Status Tabs */}
          <div className="pt-3">
            <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
              <TabsList className="grid grid-cols-4 w-full sm:w-auto">
                <TabsTrigger value="pending" className="text-xs">
                  Pending ({counts.pending})
                </TabsTrigger>
                <TabsTrigger value="approved" className="text-xs">
                  Approved ({counts.approved})
                </TabsTrigger>
                <TabsTrigger value="rejected" className="text-xs">
                  Rejected ({counts.rejected})
                </TabsTrigger>
                <TabsTrigger value="all" className="text-xs">
                  All ({counts.all})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, ward, role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 text-sm"
              />
            </div>
            <div className="w-full sm:w-64">
  <SearchableSelect
    value={panchayathFilter}
    onValueChange={(v) => setPanchayathFilter(v || "all")}
    options={panchayathOptions}
    placeholder="Filter by Panchayath"
    searchPlaceholder="Search panchayath..."
  />
</div>

            <div className="w-full sm:w-64">
              <SearchableSelect
                value={panchayathFilter}
                onChange={setPanchayathFilter}
                options={panchayathOptions}
                placeholder="Filter by Panchayath"
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-muted-foreground gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-sm">Loading applications...</p>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-2">
              <Inbox className="w-10 h-10 mx-auto text-muted-foreground/40" />
              <p className="font-medium">No registrations found</p>
              <p className="text-xs">
                {activeTab === "pending"
                  ? "There are no pending registrations waiting for review."
                  : activeTab === "approved"
                  ? "No approved registrations recorded yet."
                  : "Try adjusting your search or filters."}
              </p>
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Profile / Qualification</TableHead>
                    <TableHead>Applied Role</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Reports To</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApps.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        {app.status === "pending" ? (
                          <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-50 dark:bg-amber-950/30">
                            Pending
                          </Badge>
                        ) : app.status === "approved" ? (
                          <Badge variant="outline" className="border-emerald-500/50 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30">
                            Approved
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-red-500/50 text-red-600 bg-red-50 dark:bg-red-950/30">
                            Rejected
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{app.applicant_name}</div>
                        <a
                          href={`tel:${app.applicant_mobile}`}
                          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3" />
                          {app.applicant_mobile}
                        </a>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs flex items-center gap-1 text-foreground">
                          <GraduationCap className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <span>{app.education_qualification || "Not specified"}</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span>Age: {app.applicant_age} yrs</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {ROLE_LABELS[app.role] || app.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">{app.panchayath?.name || "—"}</div>
                        <div className="text-xs text-muted-foreground">Ward: {app.ward}</div>
                      </TableCell>
                      <TableCell>
                        {app.parent_agent ? (
                          <div>
                            <div className="text-xs font-medium">{app.parent_agent.name}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {ROLE_LABELS[app.parent_agent.role] || app.parent_agent.role}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">None (Top Level)</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div>Applied: {new Date(app.created_at).toLocaleDateString()}</div>
                        {app.reviewed_at && (
                          <div className="text-[10px] text-muted-foreground/80">
                            Reviewed: {new Date(app.reviewed_at).toLocaleDateString()}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {app.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                variant="default"
                                className="h-8 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleApprove(app)}
                                disabled={actionLoadingId === app.id}
                              >
                                {actionLoadingId === app.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle className="w-3.5 h-3.5" />
                                )}
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 gap-1 text-destructive hover:bg-destructive/10"
                                onClick={() => setRejectingApp(app)}
                                disabled={actionLoadingId === app.id}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </Button>
                            </>
                          )}
                          {app.status === "approved" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs text-muted-foreground"
                              onClick={() => handleRevertToPending(app)}
                              disabled={actionLoadingId === app.id}
                            >
                              Move to Pending
                            </Button>
                          )}
                          {app.status === "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs text-muted-foreground"
                              onClick={() => handleRevertToPending(app)}
                              disabled={actionLoadingId === app.id}
                            >
                              Re-open
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reject Confirmation Dialog */}
      <AlertDialog open={!!rejectingApp} onOpenChange={(o) => !o && setRejectingApp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Registration Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject the application for{" "}
              <strong className="text-foreground">{rejectingApp?.applicant_name}</strong>? It will be moved to the
              Rejected list and will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReject}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Reject Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
