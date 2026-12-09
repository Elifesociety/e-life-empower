import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PennyekartAgent, ROLE_LABELS, AgentRole, useAgentMutations } from "@/hooks/usePennyekartAgents";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Search,
  Phone,
  UserCheck,
  Clock,
  RefreshCw,
  GraduationCap,
  Calendar,
  Users,
  RotateCcw,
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

interface ApplicantAgent extends PennyekartAgent {
  age?: number | null;
  education_qualification?: string | null;
}

interface Props {
  onAgentApproved?: () => void;
  onEditAgent?: (agent: PennyekartAgent) => void;
}

export function AgentRegistrationsTab({ onAgentApproved, onEditAgent }: Props) {
  const { updateAgent, deleteAgent } = useAgentMutations();
  const [agents, setAgents] = useState<ApplicantAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState<"pending" | "approved" | "all">("pending");
  const [search, setSearch] = useState("");
  const [panchayathFilter, setPanchayathFilter] = useState("all");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectingAgent, setRejectingAgent] = useState<ApplicantAgent | null>(null);
  const [panchayaths, setPanchayaths] = useState<{ id: string; name: string }[]>([]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("pennyekart_agents")
        .select(`
          *,
          panchayath:panchayaths(name),
          parent_agent:pennyekart_agents!parent_agent_id(name, role)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAgents((data as any) || []);
    } catch (err: any) {
      toast.error("Failed to load registrations: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();

    // Fetch active Panchayaths for filter
    supabase
      .from("panchayaths")
      .select("id, name")
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => setPanchayaths(data || []));
  }, []);

  // One-click approval
  const handleApprove = async (agent: ApplicantAgent) => {
    setActionLoadingId(agent.id);
    try {
      const { error } = await updateAgent(agent.id, { is_active: true });
      if (error) throw new Error(error);

      toast.success(`${agent.name} has been approved and activated!`);
      // Update state in place so they move cleanly to Approved
      setAgents((prev) =>
        prev.map((a) => (a.id === agent.id ? { ...a, is_active: true } : a))
      );
      if (onAgentApproved) onAgentApproved();
    } catch (err: any) {
      toast.error("Approval failed: " + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Revert back to pending / deactivate
  const handleRevertToPending = async (agent: ApplicantAgent) => {
    setActionLoadingId(agent.id);
    try {
      const { error } = await updateAgent(agent.id, { is_active: false });
      if (error) throw new Error(error);

      toast.success(`${agent.name} moved back to pending review.`);
      setAgents((prev) =>
        prev.map((a) => (a.id === agent.id ? { ...a, is_active: false } : a))
      );
      if (onAgentApproved) onAgentApproved();
    } catch (err: any) {
      toast.error("Failed to update status: " + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject / delete registration
  const handleConfirmReject = async () => {
    if (!rejectingAgent) return;
    setActionLoadingId(rejectingAgent.id);
    try {
      const { error } = await deleteAgent(rejectingAgent.id);
      if (error) throw new Error(error);

      toast.success(`Application for ${rejectingAgent.name} removed.`);
      setAgents((prev) => prev.filter((a) => a.id !== rejectingAgent.id));
    } catch (err: any) {
      toast.error("Failed to remove: " + err.message);
    } finally {
      setActionLoadingId(null);
      setRejectingAgent(null);
    }
  };

  // Counts for tabs and stats
  const pendingCount = useMemo(() => agents.filter((a) => !a.is_active).length, [agents]);
  const approvedCount = useMemo(() => agents.filter((a) => a.is_active).length, [agents]);
  const allCount = agents.length;

  // Filtered list based on status tab, search, and panchayath
  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const matchesStatus =
        statusTab === "all" ||
        (statusTab === "pending" && !agent.is_active) ||
        (statusTab === "approved" && agent.is_active);

      const matchesSearch =
        !search ||
        agent.name.toLowerCase().includes(search.toLowerCase()) ||
        agent.mobile.includes(search) ||
        (agent.education_qualification &&
          agent.education_qualification.toLowerCase().includes(search.toLowerCase()));

      const matchesPanchayath =
        panchayathFilter === "all" || agent.panchayath_id === panchayathFilter;

      return matchesStatus && matchesSearch && matchesPanchayath;
    });
  }, [agents, search, panchayathFilter, statusTab]);

  const panchayathOptions = useMemo(
    () => [
      { value: "all", label: "All Panchayaths" },
      ...panchayaths.map((p) => ({ value: p.id, label: p.name })),
    ],
    [panchayaths]
  );

  return (
    <div className="space-y-4">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card
          className="p-4 border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 cursor-pointer hover:shadow-sm transition-shadow"
          onClick={() => setStatusTab("pending")}
        >
          <div className="flex items-center gap-3">
            <Clock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            <div>
              <div className="text-2xl font-bold">{pendingCount}</div>
              <div className="text-xs text-muted-foreground">Pending Approvals</div>
            </div>
          </div>
        </Card>
        <Card
          className="p-4 border-emerald-200 bg-emerald-50/40 dark:bg-emerald-950/20 cursor-pointer hover:shadow-sm transition-shadow"
          onClick={() => setStatusTab("approved")}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="text-2xl font-bold">{approvedCount}</div>
              <div className="text-xs text-muted-foreground">Approved Agents</div>
            </div>
          </div>
        </Card>
        <Card
          className="p-4 cursor-pointer hover:shadow-sm transition-shadow"
          onClick={() => setStatusTab("all")}
        >
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <div className="text-2xl font-bold">{allCount}</div>
              <div className="text-xs text-muted-foreground">Total Registrations</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Container */}
      <Card>
        <CardHeader className="pb-3 px-4 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              Agent Registrations
            </CardTitle>
            <CardDescription className="text-xs">
              Review new applicant submissions, inspect approved agents, or filter by Panchayath.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchRegistrations}
              disabled={loading}
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>

        <CardContent className="px-4 pb-4 space-y-3">
          {/* Status Navigation Tabs */}
          <Tabs
            value={statusTab}
            onValueChange={(val) => setStatusTab(val as "pending" | "approved" | "all")}
          >
            <TabsList className="grid w-full grid-cols-3 max-w-md h-9">
              <TabsTrigger value="pending" className="text-xs flex items-center gap-1.5">
                <span>Pending</span>
                <Badge variant="secondary" className="px-1.5 py-0 h-4 text-[10px]">
                  {pendingCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="approved" className="text-xs flex items-center gap-1.5">
                <span>Approved</span>
                <Badge variant="secondary" className="px-1.5 py-0 h-4 text-[10px]">
                  {approvedCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="all" className="text-xs flex items-center gap-1.5">
                <span>All</span>
                <Badge variant="secondary" className="px-1.5 py-0 h-4 text-[10px]">
                  {allCount}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search and Panchayath Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, mobile, or qualification..."
                className="pl-9 h-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <SearchableSelect
              options={panchayathOptions}
              value={panchayathFilter}
              onValueChange={setPanchayathFilter}
              placeholder="Filter by Panchayath"
              searchPlaceholder="Search Panchayath..."
              triggerClassName="h-9"
            />
          </div>

          {/* Registrations Table */}
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Age & Qualification</TableHead>
                  <TableHead>Applied Role</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Reports To</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary mb-2" />
                      <p className="text-xs text-muted-foreground">Loading applications...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                      <p className="text-sm font-medium">No registrations found.</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {statusTab === "pending"
                          ? "There are currently no pending agent applications awaiting approval."
                          : statusTab === "approved"
                          ? "No approved agents match your search or filter."
                          : "No registration records match the current criteria."}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div className="font-medium text-sm">{agent.name}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Phone className="h-3 w-3" />
                          <a href={`tel:${agent.mobile}`} className="hover:underline">
                            {agent.mobile}
                          </a>
                        </div>
                      </TableCell>

                      {/* Status Badge */}
                      <TableCell>
                        {agent.is_active ? (
                          <Badge
                            variant="outline"
                            className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs font-medium"
                          >
                            Approved
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-xs font-medium"
                          >
                            Pending
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          {agent.age ? (
                            <div className="text-xs flex items-center gap-1 text-foreground">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <span>{agent.age} years</span>
                            </div>
                          ) : null}
                          {agent.education_qualification ? (
                            <div className="text-xs flex items-center gap-1 text-muted-foreground font-medium">
                              <GraduationCap className="h-3 w-3 text-primary" />
                              <span>{agent.education_qualification}</span>
                            </div>
                          ) : null}
                          {!agent.age && !agent.education_qualification && (
                            <span className="text-xs text-muted-foreground italic">—</span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline" className="font-semibold text-xs">
                          {ROLE_LABELS[agent.role as AgentRole] || agent.role}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="text-sm">{agent.panchayath?.name || "—"}</div>
                        <div className="text-xs text-muted-foreground">Ward {agent.ward || "—"}</div>
                      </TableCell>

                      <TableCell>
                        {(agent as any).parent_agent ? (
                          <div className="text-xs">
                            <span className="font-medium">{(agent as any).parent_agent.name}</span>
                            <span className="text-muted-foreground block">
                              ({ROLE_LABELS[(agent as any).parent_agent.role as AgentRole] || (agent as any).parent_agent.role})
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-600 dark:text-amber-400 italic">
                            Unassigned
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {agent.created_at ? new Date(agent.created_at).toLocaleDateString() : "—"}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {onEditAgent && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-xs"
                              onClick={() => onEditAgent(agent)}
                            >
                              Edit
                            </Button>
                          )}

                          {!agent.is_active ? (
                            <>
                              <Button
                                size="sm"
                                className="h-8 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                                disabled={actionLoadingId === agent.id}
                                onClick={() => handleApprove(agent)}
                              >
                                {actionLoadingId === agent.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle className="h-3.5 w-3.5 mr-1" />
                                    Approve
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="h-8 px-2 text-xs"
                                disabled={actionLoadingId === agent.id}
                                onClick={() => setRejectingAgent(agent)}
                                title="Reject Application"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 px-2 text-xs text-muted-foreground hover:text-amber-600"
                              disabled={actionLoadingId === agent.id}
                              onClick={() => handleRevertToPending(agent)}
                              title="Revert back to pending review"
                            >
                              <RotateCcw className="h-3.5 w-3.5 mr-1" />
                              Revert
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Reject Confirmation Dialog */}
      <AlertDialog
        open={!!rejectingAgent}
        onOpenChange={(open) => !open && setRejectingAgent(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Registration Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject the application for{" "}
              <strong>{rejectingAgent?.name}</strong> ({rejectingAgent?.mobile})? This record will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleConfirmReject}
            >
              Reject Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
