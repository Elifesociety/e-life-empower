import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Plus, Edit, Trash2, CheckCircle2, Shield, Users, Trophy, Award, Loader2, RefreshCw, Gift } from "lucide-react";
import { toast } from "sonner";

export interface RoleCard {
  id: string;
  role: string;
  title: string;
  subtitle: string | null;
  badge_text: string | null;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

const AVAILABLE_ROLES = [
  { key: "super_admin_partner", label: "Super Admin / Business Partner" },
  { key: "team_leader", label: "Team Leader" },
  { key: "coordinator", label: "Coordinator" },
  { key: "group_leader", label: "Group Leader" },
  { key: "pro", label: "Public Relations Officer (PRO)" },
];

export function AgentRoleCardsTab() {
  const [cards, setCards] = useState<RoleCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<RoleCard | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState({
    role: "pro",
    title: "",
    subtitle: "",
    badge_text: "",
    description: "",
    responsibilitiesText: "",
    requirementsText: "",
    benefitsText: "",
    sort_order: 1,
    is_active: true,
  });

  const fetchCards = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("pennyekart_role_cards" as any)
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setCards((data as unknown as RoleCard[]) || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load role cards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleOpenAdd = () => {
    setSelectedCard(null);
    setForm({
      role: "pro",
      title: "",
      subtitle: "",
      badge_text: "Direct Field Agent",
      description: "",
      responsibilitiesText: "",
      requirementsText: "",
      benefitsText: "",
      sort_order: cards.length + 1,
      is_active: true,
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (card: RoleCard) => {
    setSelectedCard(card);
    setForm({
      role: card.role,
      title: card.title,
      subtitle: card.subtitle || "",
      badge_text: card.badge_text || "",
      description: card.description,
      responsibilitiesText: (card.responsibilities || []).join("\n"),
      requirementsText: (card.requirements || []).join("\n"),
      benefitsText: (card.benefits || []).join("\n"),
      sort_order: card.sort_order,
      is_active: card.is_active,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Title and description are required");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        role: form.role,
        title: form.title.trim(),
        subtitle: form.subtitle.trim() || null,
        badge_text: form.badge_text.trim() || null,
        description: form.description.trim(),
        responsibilities: form.responsibilitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: form.requirementsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        benefits: form.benefitsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };

      if (selectedCard) {
        const { error } = await supabase
          .from("pennyekart_role_cards" as any)
          .update(payload)
          .eq("id", selectedCard.id);
        if (error) throw error;
        toast.success("Role card updated successfully");
      } else {
        const { error } = await supabase
          .from("pennyekart_role_cards" as any)
          .insert(payload);
        if (error) throw error;
        toast.success("New role card created");
      }

      setDialogOpen(false);
      fetchCards();
    } catch (err: any) {
      toast.error(err.message || "Failed to save role card");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (card: RoleCard) => {
    try {
      const { error } = await supabase
        .from("pennyekart_role_cards" as any)
        .update({ is_active: !card.is_active })
        .eq("id", card.id);
      if (error) throw error;
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, is_active: !c.is_active } : c))
      );
      toast.success(`Card ${!card.is_active ? "activated" : "deactivated"}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!selectedCard) return;
    try {
      const { error } = await supabase
        .from("pennyekart_role_cards" as any)
        .delete()
        .eq("id", selectedCard.id);
      if (error) throw error;
      toast.success("Role card deleted");
      setDeleteDialogOpen(false);
      setSelectedCard(null);
      fetchCards();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete card");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-card border rounded-lg p-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Agent Recruitment Role Cards
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage the dynamic opportunity cards displayed on the public /register-agent page.
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Button variant="outline" size="sm" onClick={fetchCards} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Role Card
          </Button>
        </div>
      </div>

      {/* Cards List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : cards.length === 0 ? (
        <Card className="py-12 text-center text-muted-foreground">
          <CardContent>
            <p>No role cards found. Click "Add Role Card" to create your first one.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <Card key={card.id} className={`flex flex-col justify-between ${!card.is_active ? "opacity-60 bg-muted/30" : ""}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant={card.is_active ? "default" : "secondary"}>
                    {card.badge_text || card.role.replace(/_/g, " ").toUpperCase()}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">Active</span>
                    <Switch
                      checked={card.is_active}
                      onCheckedChange={() => handleToggleActive(card)}
                    />
                  </div>
                </div>
                <CardTitle className="text-base sm:text-lg mt-2">{card.title}</CardTitle>
                {card.subtitle && (
                  <CardDescription className="text-xs font-medium text-primary">
                    {card.subtitle}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3 flex-1 text-xs sm:text-sm">
                <p className="text-muted-foreground line-clamp-3">{card.description}</p>

                {card.responsibilities?.length > 0 && (
                  <div>
                    <span className="font-semibold text-xs block mb-1">Key Responsibilities:</span>
                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-muted-foreground">
                      {card.responsibilities.slice(0, 2).map((item, idx) => (
                        <li key={idx} className="line-clamp-1">{item}</li>
                      ))}
                      {card.responsibilities.length > 2 && (
                        <li className="text-[11px] italic">+{card.responsibilities.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )}

                {card.benefits?.length > 0 && (
                  <div>
                    <span className="font-semibold text-xs flex items-center gap-1 mb-1 text-emerald-700 dark:text-emerald-400">
                      <Gift className="h-3 w-3" /> Benefits & Earnings:
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-muted-foreground">
                      {card.benefits.slice(0, 2).map((item, idx) => (
                        <li key={idx} className="line-clamp-1">{item}</li>
                      ))}
                      {card.benefits.length > 2 && (
                        <li className="text-[11px] italic">+{card.benefits.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )}
              </CardContent>
              <div className="p-4 pt-0 border-t mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Order: {card.sort_order}</span>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleOpenEdit(card)}>
                    <Edit className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-destructive hover:text-destructive"
                    onClick={() => {
                      setSelectedCard(card);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedCard ? "Edit Role Card" : "Add Role Card"}</DialogTitle>
            <DialogDescription>
              Configure how this role appears to prospective agents on /register-agent.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-2 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Target Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, role: val }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_ROLES.map((r) => (
                      <SelectItem key={r.key} value={r.key}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Badge Text (e.g. Ward Leader)</Label>
                <Input
                  className="mt-1"
                  value={form.badge_text}
                  onChange={(e) => setForm((prev) => ({ ...prev, badge_text: e.target.value }))}
                  placeholder="e.g. Field Leadership"
                />
              </div>
            </div>

            <div>
              <Label>Card Title</Label>
              <Input
                className="mt-1"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Public Relations Officer (PRO)"
              />
            </div>

            <div>
              <Label>Subtitle</Label>
              <Input
                className="mt-1"
                value={form.subtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder="e.g. Direct Customer Engagement & Household Orders"
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                className="mt-1"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Explain what the agent will do and why this role matters..."
              />
            </div>

            <div>
              <Label>Responsibilities (One per line)</Label>
              <Textarea
                className="mt-1"
                rows={3}
                value={form.responsibilitiesText}
                onChange={(e) => setForm((prev) => ({ ...prev, responsibilitiesText: e.target.value }))}
                placeholder="Connect directly with families&#10;Assist with order placement&#10;Maintain 5 active customers"
              />
            </div>

            <div>
              <Label>Requirements & Eligibility (One per line)</Label>
              <Textarea
                className="mt-1"
                rows={2}
                value={form.requirementsText}
                onChange={(e) => setForm((prev) => ({ ...prev, requirementsText: e.target.value }))}
                placeholder="Resident of ward&#10;Smartphone usage"
              />
            </div>

            <div>
              <Label className="flex items-center gap-1.5">
                <Gift className="h-3.5 w-3.5 text-emerald-600" />
                Benefits & Earnings (One per line)
              </Label>
              <Textarea
                className="mt-1"
                rows={3}
                value={form.benefitsText}
                onChange={(e) => setForm((prev) => ({ ...prev, benefitsText: e.target.value }))}
                placeholder="₹500 - ₹2,000 monthly incentive&#10;Festival gift hampers&#10;Promotional career progression"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <Label>Display Order</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={form.sort_order}
                  onChange={(e) => setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))}
                />
              </div>
              <div className="flex items-center justify-between pt-6">
                <Label htmlFor="active-toggle" className="cursor-pointer">Active on Public Page</Label>
                <Switch
                  id="active-toggle"
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role Card?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{selectedCard?.title}"? Prospective agents will no longer see this card on /register-agent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
