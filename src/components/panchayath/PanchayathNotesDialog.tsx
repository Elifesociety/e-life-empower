import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  History,
  Loader2,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS } from "@/hooks/usePennyekartAgents";
import { useToast } from "@/hooks/use-toast";
import { createWardNumbers } from "@/lib/panchayathWards";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useSamrabhakaAuth } from "@/hooks/useSamrabhakaAuth";
import { Link } from "react-router-dom";

interface Note {
  id: string;
  note: string;
  note_date: string;
  ward_number: string | null;
  author_name: string | null;
  author_mobile: string | null;
}

interface WardService {
  id: string;
  service_category: string;
  title: string;
  contact_name: string | null;
  mobile: string;
  details: string | null;
}

const SERVICE_CATEGORIES = [
  { value: "delivery_staff", label: "Delivery staff" },
  { value: "community_service", label: "Community service" },
  { value: "other", label: "Other local contact" },
];

const emptyServiceDraft = {
  service_category: "community_service",
  title: "",
  contact_name: "",
  mobile: "",
  details: "",
};

interface WardAgent {
  id: string;
  name: string;
  mobile: string;
  role: string;
  ward: string;
  panchayath_id: string;
  responsible_panchayath_ids: string[] | null;
  responsible_wards: string[] | null;
}

interface Props {
  panchayathId: string | null;
  panchayathName?: string;
  wardCount?: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

const today = () => new Date().toISOString().slice(0, 10);
const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function PanchayathNotesDialog({ panchayathId, panchayathName, wardCount, open, onOpenChange }: Props) {
  const { toast } = useToast();
  const { adminToken, isAdmin, isSuperAdmin } = useAuth();
  const { token: agentToken, agent: currentAgent } = useSamrabhakaAuth();
  const [mobileAgentCanManage, setMobileAgentCanManage] = useState(false);
  const [callerMobile, setCallerMobile] = useState<string | null>(null);
  const agentRoleCanAddServices = Boolean(
    currentAgent && ["super_admin_partner", "team_leader", "coordinator", "group_leader", "pro"].includes(currentAgent.role),
  );
  const agentHasPanchayathScope = Boolean(
    currentAgent && panchayathId && (
      currentAgent.role === "super_admin_partner" ||
      currentAgent.panchayath_id === panchayathId ||
      currentAgent.responsible_panchayath_ids?.includes(panchayathId)
    ),
  );
  const canManageWardServices = Boolean(
    adminToken || isAdmin || isSuperAdmin ||
    (agentToken && agentRoleCanAddServices && agentHasPanchayathScope) ||
    mobileAgentCanManage,
  );
  const [notes, setNotes] = useState<Note[]>([]);
  const [agents, setAgents] = useState<WardAgent[]>([]);
  const [wardServices, setWardServices] = useState<WardService[]>([]);
  const [loading, setLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [wardServicesLoading, setWardServicesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serviceSaving, setServiceSaving] = useState(false);
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [serviceDraft, setServiceDraft] = useState(emptyServiceDraft);
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedWard, setSelectedWard] = useState<string | null | undefined>(undefined);
  const [detailTab, setDetailTab] = useState("updates");
  const wardNumbers = useMemo(() => createWardNumbers(wardCount), [wardCount]);

  useEffect(() => {
    let cancelled = false;
    setMobileAgentCanManage(false);
    setCallerMobile(null);
    if (!open || !panchayathId || agentToken) return () => { cancelled = true; };

    let mobile = "";
    try {
      if (localStorage.getItem("elife_gate_status") !== "verified") return () => { cancelled = true; };
      mobile = (localStorage.getItem("elife_status_mobile") || "").replace(/\D/g, "");
    } catch {
      return () => { cancelled = true; };
    }
    if (mobile.length < 10 || mobile.length > 15) return () => { cancelled = true; };

    void (async () => {
      const { data, error } = await supabase
        .from("pennyekart_agents")
        .select("role, panchayath_id, responsible_panchayath_ids")
        .eq("mobile", mobile)
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();
      if (cancelled || error || !data) return;

      const allowedRole = ["super_admin_partner", "team_leader", "coordinator", "group_leader", "pro"].includes(data.role);
      const inScope = data.role === "super_admin_partner" ||
        data.panchayath_id === panchayathId ||
        (data.responsible_panchayath_ids || []).includes(panchayathId);
      if (allowedRole && inScope) {
        setCallerMobile(mobile);
        setMobileAgentCanManage(true);
      }
    })();

    return () => { cancelled = true; };
  }, [agentToken, open, panchayathId]);

  const load = useCallback(async () => {
    if (!panchayathId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("panchayath_notes")
      .select("id, note, note_date, ward_number, author_name, author_mobile")
      .eq("panchayath_id", panchayathId)
      .order("note_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Could not load ward updates", description: error.message, variant: "destructive" });
    } else {
      setNotes((data as Note[]) || []);
    }
    setLoading(false);
  }, [panchayathId, toast]);

  const loadAgents = useCallback(async () => {
    if (!panchayathId) return;
    setServicesLoading(true);
    const columns = "id, name, mobile, role, ward, panchayath_id, responsible_panchayath_ids, responsible_wards";
    const [{ data: homeAgents, error: homeError }, { data: allocatedAgents, error: allocatedError }] = await Promise.all([
      supabase.from("pennyekart_agents").select(columns).eq("is_active", true).eq("panchayath_id", panchayathId),
      supabase.from("pennyekart_agents").select(columns).eq("is_active", true).contains("responsible_panchayath_ids", [panchayathId]),
    ]);
    const error = homeError || allocatedError;
    if (error) {
      toast({ title: "Could not load ward contacts", description: error.message, variant: "destructive" });
    } else {
      const byId = new Map<string, WardAgent>();
      [...(homeAgents || []), ...(allocatedAgents || [])].forEach((agent) => byId.set(agent.id, agent as WardAgent));
      setAgents([...byId.values()]);
    }
    setServicesLoading(false);
  }, [panchayathId, toast]);

  const loadWardServices = useCallback(async () => {
    if (!panchayathId || !selectedWard) {
      setWardServices([]);
      return;
    }
    setWardServicesLoading(true);
    const { data, error } = await supabase
      .from("ward_services")
      .select("id, service_category, title, contact_name, mobile, details")
      .eq("panchayath_id", panchayathId)
      .eq("ward_number", selectedWard)
      .eq("is_active", true)
      .order("service_category")
      .order("title");
    if (error) {
      toast({ title: "Could not load ward services", description: error.message, variant: "destructive" });
    } else {
      setWardServices((data as WardService[]) || []);
    }
    setWardServicesLoading(false);
  }, [panchayathId, selectedWard, toast]);

  useEffect(() => {
    if (!open) return;
    setText("");
    setEditingId(null);
    setSelectedDate(new Date());
    setSelectedWard(undefined);
    setDetailTab("updates");
    try {
      setAuthor(localStorage.getItem("elife_status_mobile") || "");
    } catch {
      setAuthor("");
    }
    void load();
    void loadAgents();
  }, [open, panchayathId, load, loadAgents]);

  useEffect(() => {
    if (!open || selectedWard === undefined || selectedWard === null) return;
    void loadWardServices();
  }, [open, selectedWard, loadWardServices]);

  const wardNotes = useMemo(
    () => notes.filter((note) => note.ward_number === selectedWard),
    [notes, selectedWard],
  );

  const notesByDate = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const note of wardNotes) {
      const existing = map.get(note.note_date) || [];
      existing.push(note);
      map.set(note.note_date, existing);
    }
    return map;
  }, [wardNotes]);

  const noteDays = useMemo(() => Array.from(notesByDate.keys()).map(fromKey), [notesByDate]);
  const selectedKey = selectedDate ? toKey(selectedDate) : "";
  const dayNotes = notesByDate.get(selectedKey) || [];
  const wardAgentList = useMemo(() => {
    if (!panchayathId) return [];
    return agents.filter((agent) => {
      if (selectedWard === undefined || selectedWard === null) return true;
      if (agent.role === "team_leader" || agent.role === "super_admin_partner") return true;
      if (agent.role === "coordinator") {
        return agent.ward === selectedWard || (agent.responsible_wards || []).includes(selectedWard);
      }
      return agent.ward === selectedWard;
    });
  }, [agents, panchayathId, selectedWard]);
  const deliveryContacts = wardAgentList.filter((agent) => agent.role === "pro");

  const openWard = (ward: string | null | undefined) => {
    setSelectedWard(ward);
    setDetailTab("updates");
    setText("");
    setEditingId(null);
    setSelectedDate(new Date());
    setServiceFormOpen(false);
    setServiceDraft(emptyServiceDraft);
  };

  const addWardService = async () => {
    if (!panchayathId || !selectedWard || !serviceDraft.title.trim() || !serviceDraft.mobile.trim()) return;
    setServiceSaving(true);
    const { data, error } = await supabase.functions.invoke("ward-services", {
      body: {
        action: "add",
        panchayath_id: panchayathId,
        ward_number: selectedWard,
        ...serviceDraft,
      },
      headers: adminToken
        ? { "x-admin-token": adminToken }
        : agentToken
          ? { "x-samrabhaka-token": agentToken }
          : callerMobile
            ? { "x-caller-mobile": callerMobile }
            : {},
    });
    setServiceSaving(false);
    if (error || data?.error) {
      toast({ title: "Could not add service", description: data?.error || error?.message || "Please try again.", variant: "destructive" });
      return;
    }
    setServiceDraft(emptyServiceDraft);
    setServiceFormOpen(false);
    toast({ title: "Service added", description: "This contact is now available for the ward." });
    await loadWardServices();
  };

  const save = async () => {
    if (!panchayathId || !text.trim()) return;
    setSaving(true);
    const mobile = author.replace(/\D/g, "") || null;
    let error;
    if (editingId) {
      const result = await supabase
        .from("panchayath_notes")
        .update({ note: text.trim() })
        .eq("id", editingId);
      error = result.error;
    } else {
      const result = await supabase.from("panchayath_notes").insert({
        panchayath_id: panchayathId,
        ward_number: selectedWard,
        note: text.trim(),
        note_date: today(),
        author_mobile: mobile,
        author_name: null,
      });
      error = result.error;
    }
    setSaving(false);
    if (error) {
      toast({ title: editingId ? "Could not update note" : "Could not add note", description: error.message, variant: "destructive" });
      return;
    }
    setText("");
    setEditingId(null);
    await load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("panchayath_notes").delete().eq("id", id);
    if (error) toast({ title: "Could not delete note", description: error.message, variant: "destructive" });
    else await load();
  };

  const renderNote = (note: Note, editable: boolean) => (
    <div key={note.id} className="rounded-md border-l-4 border-l-primary bg-card px-3 py-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <Badge variant="secondary" className="font-mono text-[10px]">{note.note_date}</Badge>
        {editable && (
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Edit note" onClick={() => { setEditingId(note.id); setText(note.note); }}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" aria-label="Delete note" onClick={() => remove(note.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
      <p className="whitespace-pre-wrap text-sm">{note.note}</p>
      {note.author_name && <p className="mt-1 text-[11px] text-muted-foreground">{note.author_name}</p>}
      {note.author_mobile && <p className="mt-1 font-mono text-[11px] text-muted-foreground">{note.author_mobile}</p>}
    </div>
  );

  const renderContact = (agent: WardAgent) => {
    const label = ROLE_LABELS[agent.role as keyof typeof ROLE_LABELS] ?? agent.role.replace(/_/g, " ");
    const mobile = agent.mobile.replace(/\D/g, "");
    return (
      <div key={agent.id} className="flex items-center gap-3 border-b py-2 last:border-b-0">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold">
          {agent.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{agent.name}</p>
          <p className="truncate text-xs capitalize text-muted-foreground">{label}</p>
        </div>
        <Button size="icon" variant="outline" className="h-8 w-8 shrink-0" asChild aria-label={`Call ${agent.name}`}>
          <a href={`tel:${mobile}`}><Phone className="h-4 w-4" /></a>
        </Button>
        <Button size="icon" variant="outline" className="h-8 w-8 shrink-0" asChild aria-label={`WhatsApp ${agent.name}`}>
          <a href={`https://wa.me/${mobile}`} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" /></a>
        </Button>
      </div>
    );
  };

  const renderWardService = (service: WardService) => {
    const mobile = service.mobile.replace(/\D/g, "");
    const category = SERVICE_CATEGORIES.find((item) => item.value === service.service_category)?.label ?? service.service_category;
    return (
      <div key={service.id} className="flex items-start gap-3 border-b py-3 last:border-b-0">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium">{service.title}</p>
            <Badge variant="outline" className="text-[10px]">{category}</Badge>
          </div>
          {service.contact_name && <p className="mt-0.5 text-xs text-muted-foreground">{service.contact_name}</p>}
          {service.details && <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">{service.details}</p>}
          <p className="mt-1 font-mono text-xs text-muted-foreground">{service.mobile}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Button size="icon" variant="outline" className="h-8 w-8" asChild aria-label={`Call ${service.title}`}>
            <a href={`tel:${mobile}`}><Phone className="h-4 w-4" /></a>
          </Button>
          <Button size="icon" variant="outline" className="h-8 w-8" asChild aria-label={`WhatsApp ${service.title}`}>
            <a href={`https://wa.me/${mobile}`} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" /></a>
          </Button>
        </div>
      </div>
    );
  };

  const todayNotes = wardNotes.filter((note) => note.note_date === today());
  const scopeLabel = selectedWard === null ? "Panchayath updates" : `Ward ${selectedWard}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            {selectedWard !== undefined && (
              <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Back to wards" onClick={() => openWard(undefined)}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <CalendarDays className="h-4 w-4 text-primary" />
            {selectedWard === undefined ? "Wards & Services" : scopeLabel}
            {panchayathName ? <span className="font-normal text-muted-foreground">· {panchayathName}</span> : null}
          </DialogTitle>
        </DialogHeader>

        {selectedWard === undefined ? (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>{wardNumbers.length} wards</span>
              <span>{notes.length} updates recorded</span>
            </div>
            {wardNumbers.length === 0 && (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                A ward count has not been set for this panchayath yet. Panchayath-wide notes are still available below.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {wardNumbers.map((ward) => {
                const count = notes.filter((note) => note.ward_number === ward).length;
                const latest = notes.find((note) => note.ward_number === ward)?.note_date;
                const contacts = agents.filter((agent) => {
                  if (agent.role === "team_leader" || agent.role === "super_admin_partner") return true;
                  if (agent.role === "coordinator") return agent.ward === ward || (agent.responsible_wards || []).includes(ward);
                  return agent.ward === ward;
                }).length;
                return (
                  <Button
                    key={ward}
                    variant="outline"
                    className="h-auto min-h-28 w-full justify-start whitespace-normal p-3 text-left"
                    onClick={() => openWard(ward)}
                  >
                    <span className="flex w-full flex-col items-start gap-2">
                      <span className="flex w-full items-center justify-between gap-1">
                        <span className="font-semibold">Ward {ward.padStart(2, "0")}</span>
                        <Badge variant={count > 0 ? "secondary" : "outline"} className="px-1.5 text-[10px]">{count}</Badge>
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-normal text-muted-foreground">
                        <Users className="h-3 w-3" /> {contacts} contacts
                      </span>
                      <span className="text-[10px] font-normal text-muted-foreground">
                        {latest ? (latest === today() ? "Updated today" : `Latest ${latest}`) : "No updates yet"}
                      </span>
                    </span>
                  </Button>
                );
              })}
            </div>
            <Button variant="secondary" className="h-auto w-full justify-between py-3" onClick={() => openWard(null)}>
              <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" /> Panchayath-wide updates</span>
              <Badge variant="outline">{notes.filter((note) => !note.ward_number).length}</Badge>
            </Button>
          </div>
        ) : (
          <Tabs value={detailTab} onValueChange={setDetailTab} className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="updates" className="gap-1.5"><History className="h-3.5 w-3.5" /> Updates</TabsTrigger>
              <TabsTrigger value="services" className="gap-1.5"><Truck className="h-3.5 w-3.5" /> Available Services</TabsTrigger>
            </TabsList>

            <TabsContent value="updates" className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
              <div className="space-y-2 rounded-md border bg-muted/30 p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="font-mono text-[10px]">{today()}</Badge>
                  <span>New update · {scopeLabel}</span>
                </div>
                <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder={`Write an update for ${scopeLabel.toLowerCase()}…`} rows={3} />
                <Input value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Your mobile (optional)" className="h-9 text-xs" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={save} disabled={saving || !text.trim()}>
                    {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Plus className="mr-1 h-4 w-4" />}
                    {editingId ? "Update note" : "Add update"}
                  </Button>
                  {editingId && <Button size="sm" variant="ghost" onClick={() => { setEditingId(null); setText(""); }}><X className="mr-1 h-4 w-4" /> Cancel</Button>}
                </div>
              </div>

              <Tabs defaultValue="today" className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="today">Today ({todayNotes.length})</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent value="today" className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto">
                  {loading ? <p className="py-5 text-center text-sm text-muted-foreground">Loading updates…</p> : todayNotes.length === 0 ? (
                    <p className="py-5 text-center text-sm text-muted-foreground">No updates today. Past updates are in History.</p>
                  ) : todayNotes.map((note) => renderNote(note, true))}
                </TabsContent>
                <TabsContent value="history" className="mt-2 min-h-0 flex-1 space-y-3 overflow-y-auto">
                  <div className="flex justify-center">
                    <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} modifiers={{ hasNote: noteDays }} modifiersClassNames={{ hasNote: "font-bold text-primary underline underline-offset-4" }} className={cn("pointer-events-auto rounded-md border p-3")} />
                  </div>
                  <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Days with updates ({noteDays.length})
                  </div>
                  {loading ? <p className="py-4 text-center text-sm text-muted-foreground">Loading…</p> : dayNotes.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">No updates on {selectedKey || "the selected day"}.</p>
                  ) : dayNotes.map((note) => renderNote(note, note.note_date === today()))}
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="services" className="min-h-0 flex-1 space-y-5 overflow-y-auto pt-3">
              {selectedWard !== null && selectedWard !== undefined && (
                <section className="space-y-3">
                  <div className="flex items-center gap-3 border-b pb-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold">Community & Local Services</h3>
                      <p className="text-xs text-muted-foreground">Contacts available in this ward</p>
                    </div>
                    {canManageWardServices && (
                      <Button size="sm" onClick={() => { setServiceFormOpen((value) => !value); setServiceDraft(emptyServiceDraft); }}>
                        <Plus className="mr-1.5 h-4 w-4" /> Add Service
                      </Button>
                    )}
                    {!canManageWardServices && (
                      <Button asChild size="sm" variant="outline">
                        <Link to="/samrabhaka">Agent sign in</Link>
                      </Button>
                    )}
                    <Badge variant="secondary">{wardServices.length}</Badge>
                  </div>
                  {serviceFormOpen && canManageWardServices && (
                    <div className="space-y-3 rounded-md border bg-muted/30 p-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium">Service type</label>
                          <Select value={serviceDraft.service_category} onValueChange={(value) => setServiceDraft((draft) => ({ ...draft, service_category: value }))}>
                            <SelectTrigger><SelectValue placeholder="Choose a type" /></SelectTrigger>
                            <SelectContent>
                              {SERVICE_CATEGORIES.map((category) => <SelectItem key={category.value} value={category.value}>{category.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium">Service name</label>
                          <Input value={serviceDraft.title} onChange={(event) => setServiceDraft((draft) => ({ ...draft, title: event.target.value }))} placeholder="e.g. Community health support" maxLength={120} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium">Contact name</label>
                          <Input value={serviceDraft.contact_name} onChange={(event) => setServiceDraft((draft) => ({ ...draft, contact_name: event.target.value }))} placeholder="Name (optional)" maxLength={120} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium">Mobile number</label>
                          <Input type="tel" inputMode="tel" value={serviceDraft.mobile} onChange={(event) => setServiceDraft((draft) => ({ ...draft, mobile: event.target.value }))} placeholder="Mobile number" maxLength={24} />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">Details</label>
                        <Textarea value={serviceDraft.details} onChange={(event) => setServiceDraft((draft) => ({ ...draft, details: event.target.value }))} placeholder="Availability or other useful details (optional)" rows={2} maxLength={1000} />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => { setServiceFormOpen(false); setServiceDraft(emptyServiceDraft); }}>Cancel</Button>
                        <Button size="sm" onClick={() => void addWardService()} disabled={serviceSaving || !serviceDraft.title.trim() || !serviceDraft.mobile.trim()}>
                          {serviceSaving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Plus className="mr-1.5 h-4 w-4" />}
                          Save Service
                        </Button>
                      </div>
                    </div>
                  )}
                  {wardServicesLoading ? <p className="py-4 text-center text-sm text-muted-foreground">Loading services…</p> : wardServices.length ? (
                    <div>{wardServices.map(renderWardService)}</div>
                  ) : <p className="py-3 text-sm text-muted-foreground">No local services are listed for this ward yet.</p>}
                </section>
              )}
              {servicesLoading ? <p className="py-8 text-center text-sm text-muted-foreground">Loading local contacts…</p> : (
                <>
                  <section className="space-y-2">
                    <div className="flex items-center gap-2 border-b pb-2">
                      <Truck className="h-4 w-4 text-primary" />
                      <div>
                        <h3 className="text-sm font-semibold">Delivery Staff</h3>
                        <p className="text-xs text-muted-foreground">P.R.O contacts assigned to this ward</p>
                      </div>
                      <Badge variant="secondary" className="ml-auto">{deliveryContacts.length}</Badge>
                    </div>
                    {deliveryContacts.length ? deliveryContacts.map(renderContact) : <p className="py-2 text-sm text-muted-foreground">No P.R.O delivery contact is listed for this ward.</p>}
                  </section>

                  <section className="space-y-2">
                    <div className="flex items-center gap-2 border-b pb-2">
                      <Users className="h-4 w-4 text-primary" />
                      <div>
                        <h3 className="text-sm font-semibold">Agent Support</h3>
                        <p className="text-xs text-muted-foreground">Active agents responsible for this ward</p>
                      </div>
                      <Badge variant="secondary" className="ml-auto">{wardAgentList.length}</Badge>
                    </div>
                    {wardAgentList.length ? wardAgentList.map(renderContact) : <p className="py-2 text-sm text-muted-foreground">No active agent contacts are listed for this ward.</p>}
                  </section>

                </>
              )}
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
