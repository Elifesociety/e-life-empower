import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Search, Users, Crown, Shield, UserCheck, Briefcase, ShoppingCart, FileText, User, CalendarDays, Trophy, LayoutGrid } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { PanchayathAgentsDialog } from "@/components/panchayath/PanchayathAgentsDialog";
import { PanchayathNotesDialog } from "@/components/panchayath/PanchayathNotesDialog";
import { MyTeamDialog } from "@/components/panchayath/MyTeamDialog";
import { ROLE_LABELS } from "@/hooks/usePennyekartAgents";
import { Pencil } from "lucide-react";
import { createWardNumbers } from "@/lib/panchayathWards";

interface Panchayath {
  id: string;
  name: string;
  name_ml: string | null;
  district: string | null;
  state: string | null;
  code: string | null;
  ward: string | null;
}

interface Metrics {
  coordinator: number;
  team_leader: number;
  group_leader: number;
  pro: number;
  total: number;
  customers: number;
  registrations: number;
}

interface AgentLite {
  id: string;
  name: string;
  mobile: string;
  role: string;
  panchayath_id: string;
  responsible_panchayath_ids: string[] | null;
}

const roleIcon = {
  coordinator: Crown,
  team_leader: Shield,
  group_leader: UserCheck,
  pro: Briefcase,
};

type FilterKey = "pro" | "group_leader" | "coordinator" | "team_leader" | "customers" | "registrations";
type SortKey = "code" | "name" | "pro" | "group_leader" | "coordinator" | "team_leader" | "customers" | "registrations";

const FILTER_CHIPS: { key: FilterKey; label: string }[] = [
  { key: "pro", label: "Has PRO" },
  { key: "group_leader", label: "Has Group Leader" },
  { key: "coordinator", label: "Has Coordinator" },
  { key: "team_leader", label: "Has Team Leader" },
  { key: "customers", label: "Has Customers" },
  { key: "registrations", label: "Has Registrations" },
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "code", label: "Code (default)" },
  { key: "name", label: "Name (A–Z)" },
  { key: "pro", label: "Most PROs" },
  { key: "group_leader", label: "Most Group Leaders" },
  { key: "coordinator", label: "Most Coordinators" },
  { key: "team_leader", label: "Most Team Leaders" },
  { key: "customers", label: "Most Customers" },
  { key: "registrations", label: "Most Registrations" },
];

const emptyMetrics = (): Metrics => ({
  coordinator: 0,
  team_leader: 0,
  group_leader: 0,
  pro: 0,
  total: 0,
  customers: 0,
  registrations: 0,
});

const daysAgo = (dateStr: string) => {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((today.getTime() - d.getTime()) / 86400000);
};

const updateBadge = (dateStr?: string) => {
  if (!dateStr)
    return {
      text: "No updates yet",
      cls: "bg-slate-500 text-white ring-slate-300/60 dark:ring-slate-600/60",
      pulse: true,
    };
  const n = daysAgo(dateStr);
  if (n <= 0) return { text: "Updated today", cls: "bg-emerald-600 text-white ring-emerald-300/60", pulse: false };
  if (n === 1) return { text: "Updated yesterday", cls: "bg-emerald-600 text-white ring-emerald-300/60", pulse: false };
  if (n <= 7) return { text: `Updated ${n} days ago`, cls: "bg-amber-500 text-white ring-amber-300/60", pulse: false };
  return { text: `Not updated for ${n} days`, cls: "bg-rose-600 text-white ring-rose-300/60", pulse: true };
};

const PODIUM = [
  { badge: "bg-gradient-to-br from-yellow-300 to-amber-500 text-amber-950", label: "1st", ring: "ring-amber-400/60", prize: "Gold Reward" },
  { badge: "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800", label: "2nd", ring: "ring-slate-400/60", prize: "Silver Reward" },
  { badge: "bg-gradient-to-br from-orange-300 to-amber-700 text-amber-50", label: "3rd", ring: "ring-orange-500/60", prize: "Bronze Reward" },
];

function RewardBoard({
  title,
  subtitle,
  icon: Icon,
  accent,
  unit,
  entries,
  onSelect,
}: {
  title: string;
  subtitle: string;
  icon: any;
  accent: string;
  unit: string;
  entries: { p: Panchayath; value: number }[];
  onSelect: (p: Panchayath) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className={`bg-gradient-to-r ${accent} text-white px-4 py-2.5 flex items-center gap-2`}>
        <Trophy className="w-4 h-4" />
        <div className="min-w-0">
          <div className="text-sm font-semibold leading-tight">{title}</div>
          <div className="text-[11px] opacity-90 leading-tight">{subtitle}</div>
        </div>
        <Icon className="w-4 h-4 ml-auto opacity-80" />
      </div>
      <CardContent className="p-3 space-y-2">
        {entries.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 text-center">No data yet.</p>
        ) : (
          entries.map((e, i) => (
            <button
              key={e.p.id}
              onClick={() => onSelect(e.p)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 bg-muted/40 hover:bg-muted transition-colors text-left ring-1 ${PODIUM[i].ring}`}
            >
              <span className={`shrink-0 w-9 h-9 rounded-full grid place-items-center text-xs font-bold shadow ${PODIUM[i].badge}`}>
                {PODIUM[i].label}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold truncate">{e.p.name}</span>
                <span className="block text-[11px] text-muted-foreground truncate">
                  {PODIUM[i].prize}
                  {e.p.district ? ` · ${e.p.district}` : ""}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-lg font-bold leading-none">{e.value}</span>
                <span className="block text-[10px] uppercase tracking-wide text-muted-foreground">{unit}</span>
              </span>
            </button>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export default function Panchayaths() {
  const [panchayaths, setPanchayaths] = useState<Panchayath[]>([]);
  const [myTeamOpen, setMyTeamOpen] = useState(false);
  const [metricsMap, setMetricsMap] = useState<Record<string, Metrics>>({});
  const [leadersMap, setLeadersMap] = useState<Record<string, AgentLite[]>>({});
  const [partnersMap, setPartnersMap] = useState<Record<string, AgentLite[]>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState<Set<FilterKey>>(new Set());
  const [sortBy, setSortBy] = useState<SortKey>("code");
  const [selected, setSelected] = useState<Panchayath | null>(null);
  const [notesFor, setNotesFor] = useState<Panchayath | null>(null);
  const [partnerFilter, setPartnerFilter] = useState<string>("all");
  const [adminFilter, setAdminFilter] = useState<string>("all");
  const [myPanchayathIds, setMyPanchayathIds] = useState<Set<string> | null>(null);
  const [myOnly, setMyOnly] = useState(false);
  const [myAgentName, setMyAgentName] = useState<string | null>(null);
  const [lastNoteMap, setLastNoteMap] = useState<Record<string, string>>({});
  const [noteCountMap, setNoteCountMap] = useState<Record<string, number>>({});
  const [allAgents, setAllAgents] = useState<any[]>([]);
  const [agentSearch, setAgentSearch] = useState("");
  const [focusAgentId, setFocusAgentId] = useState<string | null>(null);
  const [unassignedOnly, setUnassignedOnly] = useState(false);

  // Same rule as admin "Unassigned": no active Business Partner or Team Leader allocation
  const assignedIds = useMemo(() => {
    const ids = new Set<string>();
    allAgents.forEach((a: any) => {
      if (a.role !== "super_admin_partner" && a.role !== "team_leader") return;
      const alloc: string[] = (a.responsible_panchayath_ids || []).filter(Boolean);
      if (alloc.length > 0) alloc.forEach((id) => ids.add(id));
      else if (a.panchayath_id) ids.add(a.panchayath_id);
    });
    return ids;
  }, [allAgents]);


  const agentMatches = useMemo(() => {
    const q = agentSearch.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    if (q.length < 2) return [];
    return allAgents.filter((a) =>
      (a.name || "").toLowerCase().includes(q) || (digits.length >= 3 && (a.mobile || "").includes(digits))
    ).slice(0, 30);
  }, [agentSearch, allAgents]);

  useEffect(() => {
    (async () => {
      const [{ data: pData }, { data: aData }, { data: cData }, { data: rData }, { data: nData }] = await Promise.all([
        supabase.from("panchayaths").select("id, name, name_ml, district, state, code, ward").eq("is_active", true).order("name"),
        supabase.from("pennyekart_agents").select("id, name, mobile, role, panchayath_id, responsible_panchayath_ids").eq("is_active", true),
        supabase.from("cash_collections").select("panchayath_id"),
        supabase.from("program_registrations").select("answers"),
        supabase.from("panchayath_notes").select("panchayath_id, note_date").order("note_date", { ascending: false }),
      ]);
      const lastNotes: Record<string, string> = {};
      const noteCounts: Record<string, number> = {};
      (nData || []).forEach((n: any) => {
        if (!n.panchayath_id) return;
        if (!lastNotes[n.panchayath_id]) lastNotes[n.panchayath_id] = n.note_date;
        noteCounts[n.panchayath_id] = (noteCounts[n.panchayath_id] || 0) + 1;
      });
      setAllAgents(aData || []);
      setLastNoteMap(lastNotes);
      setNoteCountMap(noteCounts);
      const map: Record<string, Metrics> = {};
      const ensure = (pid: string) => (map[pid] ||= emptyMetrics());
      const leaders: Record<string, AgentLite[]> = {};
      const partners: Record<string, AgentLite[]> = {};
      (aData || []).forEach((a: any) => {
        if (a.panchayath_id) {
          const m = ensure(a.panchayath_id);
          if (a.role in m) (m as any)[a.role]++;
          m.total++;
        }
        if (a.role === "team_leader" && a.panchayath_id) {
          (leaders[a.panchayath_id] ||= []).push(a);
        }
        if (a.role === "super_admin_partner") {
          const ids = new Set<string>([a.panchayath_id, ...(a.responsible_panchayath_ids || [])].filter(Boolean));
          ids.forEach((pid) => (partners[pid] ||= []).push(a));
        }
      });
      (cData || []).forEach((c: any) => {
        if (c.panchayath_id) ensure(c.panchayath_id).customers++;
      });
      (rData || []).forEach((r: any) => {
        const pid = r?.answers?._fixed?.panchayath_id;
        if (pid) ensure(pid).registrations++;
      });
      const sorted = (pData || []).sort((a: any, b: any) => {
        if (!a.code && !b.code) return 0;
        if (!a.code) return 1;
        if (!b.code) return -1;
        return a.code.localeCompare(b.code);
      });
      setMetricsMap(map);
      setLeadersMap(leaders);
      setPartnersMap(partners);
      setPanchayaths(sorted);
      setLoading(false);
    })();
  }, []);

  // Resolve current user's panchayaths from MobileGate mobile
  useEffect(() => {
    (async () => {
      try {
        const mobile = (localStorage.getItem("elife_status_mobile") || "").replace(/\D/g, "");
        if (mobile.length !== 10) {
          setMyPanchayathIds(new Set());
          return;
        }
        const { data } = await supabase
          .from("pennyekart_agents")
          .select("name, panchayath_id, responsible_panchayath_ids")
          .eq("mobile", mobile)
          .eq("is_active", true);
        const ids = new Set<string>();
        let name: string | null = null;
        (data || []).forEach((a: any) => {
          const allocated: string[] = (a.responsible_panchayath_ids || []).filter(Boolean);
          if (allocated.length > 0) allocated.forEach((id) => ids.add(id));
          else if (a.panchayath_id) ids.add(a.panchayath_id);
          if (!name) name = a.name;
        });
        setMyPanchayathIds(ids);
        setMyAgentName(name);
      } catch {
        setMyPanchayathIds(new Set());
      }
    })();
  }, []);

  const toggleFilter = (k: FilterKey) =>
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  const clearAll = () => {
    setActiveFilters(new Set());
    setSortBy("code");
    setSearch("");
    setMyOnly(false);
    setUnassignedOnly(false);
    setPartnerFilter("all");
    setAdminFilter("all");
  };

  const partnerOptions = useMemo(() => {
    const m = new Map<string, string>();
    Object.values(partnersMap).forEach((list) => list.forEach((a) => m.set(a.id, a.name)));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [partnersMap]);

  const adminOptions = useMemo(() => {
    const m = new Map<string, string>();
    Object.values(leadersMap).forEach((list) => list.forEach((a) => m.set(a.id, a.name)));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [leadersMap]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = panchayaths.filter((p) => {
      if (unassignedOnly && assignedIds.has(p.id)) return false;
      if (myOnly && myPanchayathIds && !myPanchayathIds.has(p.id)) return false;
      if (partnerFilter !== "all") {
        const list = partnersMap[p.id] || [];
        if (partnerFilter === "none") {
          if (list.length > 0) return false;
        } else if (!list.some((a) => a.id === partnerFilter)) return false;
      }
      if (adminFilter !== "all") {
        const list = leadersMap[p.id] || [];
        if (adminFilter === "none") {
          if (list.length > 0) return false;
        } else if (!list.some((a) => a.id === adminFilter)) return false;
      }
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.name_ml?.toLowerCase().includes(q) ||
          p.district?.toLowerCase().includes(q) ||
          p.code?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (activeFilters.size) {
        const m = metricsMap[p.id] || emptyMetrics();
        for (const f of activeFilters) {
          if ((m as any)[f] <= 0) return false;
        }
      }
      return true;
    });
    if (sortBy !== "code") {
      list = [...list].sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        const av = (metricsMap[a.id] as any)?.[sortBy] || 0;
        const bv = (metricsMap[b.id] as any)?.[sortBy] || 0;
        return bv - av;
      });
    }
    return list;
  }, [panchayaths, search, activeFilters, sortBy, metricsMap, myOnly, myPanchayathIds, partnerFilter, adminFilter, partnersMap, leadersMap, unassignedOnly, assignedIds]);


  const totals = useMemo(() => {
    return Object.values(metricsMap).reduce(
      (acc, c) => {
        acc.coordinator += c.coordinator;
        acc.team_leader += c.team_leader;
        acc.group_leader += c.group_leader;
        acc.pro += c.pro;
        acc.total += c.total;
        acc.customers += c.customers;
        acc.registrations += c.registrations;
        return acc;
      },
      emptyMetrics(),
    );
  }, [metricsMap]);

  // 🏆 Rewards: top 3 panchayaths by agent count and by updates count
  const rewards = useMemo(() => {
    const rank = (getter: (p: Panchayath) => number) =>
      panchayaths
        .map((p) => ({ p, value: getter(p) }))
        .filter((x) => x.value > 0)
        .sort((a, b) => b.value - a.value || a.p.name.localeCompare(b.p.name))
        .slice(0, 3);
    return {
      agents: rank((p) => metricsMap[p.id]?.total || 0),
      updates: rank((p) => noteCountMap[p.id] || 0),
    };
  }, [panchayaths, metricsMap, noteCountMap]);

  const hasActive = activeFilters.size > 0 || sortBy !== "code" || search.trim().length > 0 || myOnly || unassignedOnly || partnerFilter !== "all" || adminFilter !== "all";
  const hasMy = !!(myPanchayathIds && myPanchayathIds.size > 0);

  return (
    <Layout>
      <div className="container mx-auto py-6 px-4 max-w-7xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild className="mb-3">
            <Link to="/"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Home</Link>
          </Button>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-kerala-green flex items-center gap-2">
              <MapPin className="w-7 h-7" /> Panchayath Details
            </h1>
            <Button onClick={() => setMyTeamOpen(true)} className="gap-1.5">
              <Users className="w-4 h-4" /> My Team
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {panchayaths.length} panchayaths · {totals.total} total agents across the hierarchy
          </p>
        </div>

        {/* Summary chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
          {[
            { k: "Panchayaths", v: panchayaths.length, c: "bg-emerald-100 text-emerald-800" },
            { k: "Coordinators", v: totals.coordinator, c: "bg-amber-100 text-amber-800" },
            { k: "Team Leaders", v: totals.team_leader, c: "bg-blue-100 text-blue-800" },
            { k: "Group Leaders", v: totals.group_leader, c: "bg-purple-100 text-purple-800" },
            { k: "P.R.Os", v: totals.pro, c: "bg-rose-100 text-rose-800" },
            { k: "Customers", v: totals.customers, c: "bg-cyan-100 text-cyan-800" },
            { k: "Registrations", v: totals.registrations, c: "bg-indigo-100 text-indigo-800" },
          ].map((s) => (
            <div key={s.k} className={`rounded-lg px-3 py-2 ${s.c}`}>
              <div className="text-[10px] uppercase tracking-wide opacity-80">{s.k}</div>
              <div className="text-lg font-bold">{s.v}</div>
            </div>
          ))}
        </div>

        {/* 🏆 Rewards — Best performers */}
        {!loading && (rewards.agents.length > 0 || rewards.updates.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-6">
            <RewardBoard
              title="Top Agent Strength"
              subtitle="Most agents in the hierarchy"
              icon={Users}
              accent="from-emerald-600 to-green-700"
              unit="agents"
              entries={rewards.agents}
              onSelect={setSelected}
            />
            <RewardBoard
              title="Top Update Activity"
              subtitle="Most panchayath updates posted"
              icon={FileText}
              accent="from-amber-500 to-orange-600"
              unit="updates"
              entries={rewards.updates}
              onSelect={setSelected}
            />
          </div>
        )}

        <div className="mb-3">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={agentSearch} onChange={(e) => setAgentSearch(e.target.value)} placeholder="Search agent by name or mobile…" className="pl-9" />
          </div>
          {agentMatches.length > 0 && (
            <div className="mt-2 space-y-2 max-h-96 overflow-y-auto">
              {agentMatches.map((a) => {
                const pids: string[] = Array.from(new Set([...(a.responsible_panchayath_ids || []), a.panchayath_id].filter(Boolean)));
                return (
                  <Card key={a.id}><CardContent className="p-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{a.name}</span>
                      <Badge variant="secondary">{(ROLE_LABELS as any)[a.role] ?? a.role}</Badge>
                      <a href={`tel:${a.mobile}`} className="text-sm text-primary underline">{a.mobile}</a>
                      <Button size="sm" variant="outline" className="ml-auto h-7" onClick={() => {
                        const p = panchayaths.find((x) => x.id === a.panchayath_id);
                        if (p) { setFocusAgentId(a.id); setSelected(p); }
                      }}><Pencil className="w-3 h-3 mr-1" />Edit</Button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {pids.map((pid) => { const p = panchayaths.find((x) => x.id === pid); return p ? (
                        <Button key={pid} size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => { setFocusAgentId(null); setSelected(p); }}><MapPin className="w-3 h-3 mr-1" />{p.name}</Button>
                      ) : null; })}
                    </div>
                  </CardContent></Card>
                );
              })}
            </div>
          )}
          {agentSearch.trim().length >= 2 && agentMatches.length === 0 && <p className="text-sm text-muted-foreground mt-2">No agents found.</p>}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search panchayath, district, code…"
              className="pl-9"
            />
          </div>
          <Button
            variant={myOnly ? "default" : "outline"}
            size="default"
            onClick={() => setMyOnly((v) => !v)}
            disabled={!hasMy}
            title={hasMy ? (myAgentName ? `Filter to ${myAgentName}'s panchayaths` : "Filter to your panchayaths") : "Set your mobile number on the home page to enable"}
            className={myOnly ? "bg-amber-500 hover:bg-amber-600 text-green-900" : ""}
          >
            <User className="w-4 h-4 mr-1.5" />
            {myOnly ? `My Panchayaths (${myPanchayathIds?.size ?? 0})` : "My Panchayaths"}
          </Button>
          <Button
            variant={unassignedOnly ? "destructive" : "outline"}
            onClick={() => setUnassignedOnly((v) => !v)}
          >
            <MapPin className="w-4 h-4 mr-1.5" />
            Unassigned ({panchayaths.filter((p) => !assignedIds.has(p.id)).length})
          </Button>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
            <SelectTrigger className="sm:w-56"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.key} value={o.key}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
          <Select value={partnerFilter} onValueChange={setPartnerFilter}>
            <SelectTrigger><SelectValue placeholder="Super Admin / Business Partner" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Super Admins / Partners</SelectItem>
              <SelectItem value="none">Not allocated</SelectItem>
              {partnerOptions.map(([id, name]) => (
                <SelectItem key={id} value={id}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={adminFilter} onValueChange={setAdminFilter}>
            <SelectTrigger><SelectValue placeholder="Admin (Team Leader)" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Admins / Team Leaders</SelectItem>
              <SelectItem value="none">Not allocated</SelectItem>
              {adminOptions.map(([id, name]) => (
                <SelectItem key={id} value={id}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>



        <div className="flex flex-wrap gap-2 items-center mb-4">
          {FILTER_CHIPS.map((c) => {
            const active = activeFilters.has(c.key);
            return (
              <Badge
                key={c.key}
                variant={active ? "default" : "outline"}
                onClick={() => toggleFilter(c.key)}
                className="cursor-pointer select-none"
              >
                {c.label}
              </Badge>
            );
          })}
          {hasActive && (
            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={clearAll}>
              Clear all
            </Button>
          )}
          <span className="text-xs text-muted-foreground ml-auto">
            Showing {filtered.length} of {panchayaths.length}
          </span>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground py-12">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No panchayaths found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((p) => {
              const counts = metricsMap[p.id] || emptyMetrics();
              const upd = updateBadge(lastNoteMap[p.id]);
              return (
                <Card
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className="cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all border-l-4 border-l-kerala-green"
                >

                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold">{p.name}</div>
                        {!loading && !assignedIds.has(p.id) && (
                          <Badge variant="destructive" className="mt-1 mr-1 text-[10px]">Unassigned</Badge>
                        )}
                        {p.name_ml && <div className="text-xs text-muted-foreground font-normal">{p.name_ml}</div>}
                        {p.code && (
                          <Badge variant="outline" className="mt-1 text-[10px] font-mono">
                            Code: {p.code}
                          </Badge>
                        )}
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        <Users className="w-3 h-3 mr-1" /> {counts.total}
                      </Badge>
                    </CardTitle>
                    {(p.district || p.state) && (
                      <p className="text-xs text-muted-foreground">
                        {[p.district, p.state].filter(Boolean).join(", ")}
                      </p>
                    )}
                    <div
                      className={`mt-2 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide shadow-sm ring-2 w-full justify-center ${upd.cls}`}
                    >
                      {upd.pulse && <span className="h-2 w-2 rounded-full bg-white animate-pulse" />}
                      <CalendarDays className="w-3.5 h-3.5" /> {upd.text}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {(["coordinator", "team_leader", "group_leader", "pro"] as const).map((r) => {
                        const Icon = roleIcon[r];
                        const label = r === "pro" ? "P.R.O" : r.replace("_", " ");
                        const v = counts[r];
                        return (
                          <div key={r} className={`flex items-center justify-between rounded bg-muted/50 px-2 py-1 ${v === 0 ? "opacity-50" : ""}`}>
                            <span className="flex items-center gap-1 capitalize text-muted-foreground">
                              <Icon className="w-3 h-3" /> {label}
                            </span>
                            <span className="font-semibold">{v}</span>
                          </div>
                        );
                      })}
                      <div className={`flex items-center justify-between rounded bg-cyan-50 dark:bg-cyan-950/30 px-2 py-1 ${counts.customers === 0 ? "opacity-50" : ""}`}>
                        <span className="flex items-center gap-1 text-cyan-700 dark:text-cyan-300">
                          <ShoppingCart className="w-3 h-3" /> Customers
                        </span>
                        <span className="font-semibold">{counts.customers}</span>
                      </div>
                      <div className={`flex items-center justify-between rounded bg-indigo-50 dark:bg-indigo-950/30 px-2 py-1 ${counts.registrations === 0 ? "opacity-50" : ""}`}>
                        <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-300">
                          <FileText className="w-3 h-3" /> Registrations
                        </span>
                        <span className="font-semibold">{counts.registrations}</span>
                      </div>
                    </div>

                    {/* Super Admin / Business Partners */}
                    <div className="rounded-md border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 px-2.5 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300 mb-1">
                        <Crown className="w-3 h-3" /> Super Admin / Business Partner
                      </div>
                      {(partnersMap[p.id] || []).length === 0 ? (
                        <p className="text-[11px] text-muted-foreground italic">Not allocated</p>
                      ) : (
                        <ul className="space-y-1">
                          {partnersMap[p.id].map((a) => (
                            <li key={a.id} className="flex items-center justify-between text-xs">
                              <span className="font-medium text-amber-900 dark:text-amber-200">{a.name}</span>
                              <a href={`tel:${a.mobile}`} onClick={(e) => e.stopPropagation()} className="text-[11px] font-mono text-amber-700 dark:text-amber-300 hover:underline">{a.mobile}</a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Team Leaders */}
                    <div className="rounded-md border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-950/30 dark:to-sky-950/30 px-2.5 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300 mb-1">
                        <Shield className="w-3 h-3" /> Team Leaders
                      </div>
                      {(leadersMap[p.id] || []).length === 0 ? (
                        <p className="text-[11px] text-muted-foreground italic">Not allocated</p>
                      ) : (
                        <ul className="space-y-1">
                          {leadersMap[p.id].map((a) => (
                            <li key={a.id} className="flex items-center justify-between text-xs">
                              <span className="font-medium text-blue-900 dark:text-blue-200">{a.name}</span>
                              <a href={`tel:${a.mobile}`} onClick={(e) => e.stopPropagation()} className="text-[11px] font-mono text-blue-700 dark:text-blue-300 hover:underline">{a.mobile}</a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full text-xs"
                        onClick={(e) => { e.stopPropagation(); setNotesFor(p); }}
                      >
                        <LayoutGrid className="mr-1.5 h-3.5 w-3.5" /> Wards
                        <Badge variant="outline" className="ml-auto px-1.5 py-0 text-[10px]">{createWardNumbers(p.ward).length}</Badge>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                        onClick={(e) => { e.stopPropagation(); setNotesFor(p); }}
                      >
                        <CalendarDays className="mr-1.5 h-3.5 w-3.5" /> Updation Notes
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <PanchayathAgentsDialog
        panchayath={selected}
        open={!!selected}
        onOpenChange={(o) => { if (!o) { setSelected(null); setFocusAgentId(null); } }}
        focusAgentId={focusAgentId}
      />
      <PanchayathNotesDialog
        panchayathId={notesFor?.id ?? null}
        panchayathName={notesFor?.name}
        wardCount={notesFor?.ward ?? null}
        open={!!notesFor}
        onOpenChange={(o) => !o && setNotesFor(null)}
      />
      <MyTeamDialog open={myTeamOpen} onOpenChange={setMyTeamOpen} />


    </Layout>

  );
}
