import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicAgentRegisterDialog } from "@/components/home/PublicAgentRegisterDialog";
import { supabase } from "@/integrations/supabase/client";
import { UserPlus, ArrowLeft, CheckCircle2, Shield, Users, Trophy, Award, Sparkles, Loader2 } from "lucide-react";

interface RoleCard {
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
}

const ROLE_ICONS: Record<string, any> = {
  super_admin_partner: Trophy,
  team_leader: Shield,
  coordinator: Award,
  group_leader: Users,
  pro: Sparkles,
};

export default function RegisterAgent() {
  const [cards, setCards] = useState<RoleCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>("pro");

  useEffect(() => {
    supabase
      .from("pennyekart_role_cards" as any)
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          setCards(data as unknown as RoleCard[]);
        }
        setLoading(false);
      });
  }, []);

  const handleSelectRole = (roleKey: string) => {
    setSelectedRole(roleKey);
    setDialogOpen(true);
  };

  return (
    <Layout>
      <div className="py-8 sm:py-12 bg-muted/20 min-h-[80vh]">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <Link to="/" className="inline-flex items-center text-xs sm:text-sm text-muted-foreground hover:text-primary mb-4">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <UserPlus className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Join the e-Life Agent Network
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-3">
              Choose the role that fits your experience and community reach. Select a card below to register and start your journey.
            </p>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : cards.length === 0 ? (
            <div className="text-center py-12">
              <Button size="lg" onClick={() => handleSelectRole("pro")}>
                <UserPlus className="h-4 w-4 mr-2" />
                Register as Agent
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map((card) => {
                const Icon = ROLE_ICONS[card.role] || UserPlus;
                return (
                  <Card
                    key={card.id}
                    className="flex flex-col justify-between hover:shadow-lg transition-all border-2 hover:border-primary/50 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full pointer-events-none" />
                    <div>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Icon className="h-5 w-5" />
                          </div>
                          {card.badge_text && (
                            <Badge variant="secondary" className="font-semibold">
                              {card.badge_text}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-xl">{card.title}</CardTitle>
                        {card.subtitle && (
                          <CardDescription className="text-xs font-medium text-primary">
                            {card.subtitle}
                          </CardDescription>
                        )}
                      </CardHeader>

                      <CardContent className="space-y-4 text-xs sm:text-sm">
                        <p className="text-muted-foreground leading-relaxed">
                          {card.description}
                        </p>

                        {card.responsibilities?.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t">
                            <span className="font-semibold text-xs text-foreground block">
                              Key Responsibilities:
                            </span>
                            <ul className="space-y-1 text-xs text-muted-foreground">
                              {card.responsibilities.map((resp, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                  <span>{resp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {card.requirements?.length > 0 && (
                          <div className="space-y-1 pt-2 border-t text-[11px] text-muted-foreground">
                            <span className="font-semibold text-foreground block">
                              Requirements:
                            </span>
                            <p>{card.requirements.join(" • ")}</p>
                          </div>
                        )}
                      </CardContent>
                    </div>

                    <CardFooter className="pt-2">
                      <Button
                        className="w-full font-semibold shadow-sm"
                        onClick={() => handleSelectRole(card.role)}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Apply for {card.title}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <PublicAgentRegisterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultRole={selectedRole}
        lockedRole={true}
      />
    </Layout>
  );
}
