import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicAgentRegisterDialog } from "@/components/home/PublicAgentRegisterDialog";
import { supabase } from "@/integrations/supabase/client";
import { 
  UserPlus, 
  ArrowLeft, 
  CheckCircle2, 
  Shield, 
  Users, 
  Trophy, 
  Award, 
  Sparkles, 
  Loader2,
  Gift
} from "lucide-react";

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

interface RoleTheme {
  icon: any;
  levelBadge: string;
  cardBorder: string;
  hoverBorder: string;
  headerGradient: string;
  badgeClass: string;
  iconBg: string;
  iconColor: string;
  topStripe: string;
  checkColor: string;
  benefitBg: string;
  buttonClass: string;
  cornerGlow: string;
}

const ROLE_THEMES: Record<string, RoleTheme> = {
  super_admin_partner: {
    icon: Trophy,
    levelBadge: "Level 1 • Regional",
    cardBorder: "border-amber-200/80 dark:border-amber-800/40",
    hoverBorder: "hover:border-amber-400 hover:shadow-amber-500/15",
    headerGradient: "bg-gradient-to-br from-amber-500/15 via-yellow-500/5 to-transparent",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200",
    iconBg: "bg-gradient-to-br from-amber-500 to-yellow-600 shadow-md shadow-amber-500/25",
    iconColor: "text-white",
    topStripe: "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600",
    checkColor: "text-amber-600 dark:text-amber-400",
    benefitBg: "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/60 dark:border-amber-800/30",
    buttonClass: "bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white shadow-md shadow-amber-600/20",
    cornerGlow: "bg-amber-500/10",
  },
  team_leader: {
    icon: Shield,
    levelBadge: "Level 2 • Panchayath",
    cardBorder: "border-emerald-200/80 dark:border-emerald-800/40",
    hoverBorder: "hover:border-emerald-400 hover:shadow-emerald-500/15",
    headerGradient: "bg-gradient-to-br from-emerald-500/15 via-teal-500/5 to-transparent",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200",
    iconBg: "bg-gradient-to-br from-emerald-600 to-teal-600 shadow-md shadow-emerald-500/25",
    iconColor: "text-white",
    topStripe: "bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600",
    checkColor: "text-emerald-600 dark:text-emerald-400",
    benefitBg: "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-800/30",
    buttonClass: "bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20",
    cornerGlow: "bg-emerald-500/10",
  },
  coordinator: {
    icon: Award,
    levelBadge: "Level 3 • Cluster",
    cardBorder: "border-indigo-200/80 dark:border-indigo-800/40",
    hoverBorder: "hover:border-indigo-400 hover:shadow-indigo-500/15",
    headerGradient: "bg-gradient-to-br from-indigo-500/15 via-blue-500/5 to-transparent",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-200",
    iconBg: "bg-gradient-to-br from-indigo-600 to-blue-600 shadow-md shadow-indigo-500/25",
    iconColor: "text-white",
    topStripe: "bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600",
    checkColor: "text-indigo-600 dark:text-indigo-400",
    benefitBg: "bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-200/60 dark:border-indigo-800/30",
    buttonClass: "bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-md shadow-indigo-600/20",
    cornerGlow: "bg-indigo-500/10",
  },
  group_leader: {
    icon: Users,
    levelBadge: "Level 4 • Ward",
    cardBorder: "border-purple-200/80 dark:border-purple-800/40",
    hoverBorder: "hover:border-purple-400 hover:shadow-purple-500/15",
    headerGradient: "bg-gradient-to-br from-purple-500/15 via-violet-500/5 to-transparent",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/60 dark:text-purple-200",
    iconBg: "bg-gradient-to-br from-purple-600 to-violet-600 shadow-md shadow-purple-500/25",
    iconColor: "text-white",
    topStripe: "bg-gradient-to-r from-purple-500 via-violet-500 to-purple-600",
    checkColor: "text-purple-600 dark:text-purple-400",
    benefitBg: "bg-purple-50/70 dark:bg-purple-950/20 border-purple-200/60 dark:border-purple-800/30",
    buttonClass: "bg-gradient-to-r from-purple-600 via-purple-500 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-md shadow-purple-600/20",
    cornerGlow: "bg-purple-500/10",
  },
  pro: {
    icon: Sparkles,
    levelBadge: "Level 5 • Field",
    cardBorder: "border-rose-200/80 dark:border-rose-800/40",
    hoverBorder: "hover:border-rose-400 hover:shadow-rose-500/15",
    headerGradient: "bg-gradient-to-br from-rose-500/15 via-pink-500/5 to-transparent",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200",
    iconBg: "bg-gradient-to-br from-rose-600 to-pink-600 shadow-md shadow-rose-500/25",
    iconColor: "text-white",
    topStripe: "bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600",
    checkColor: "text-rose-600 dark:text-rose-400",
    benefitBg: "bg-rose-50/70 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-800/30",
    buttonClass: "bg-gradient-to-r from-rose-600 via-rose-500 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white shadow-md shadow-rose-600/20",
    cornerGlow: "bg-rose-500/10",
  },
};

const DEFAULT_THEME: RoleTheme = {
  icon: UserPlus,
  levelBadge: "Agent Role",
  cardBorder: "border-border",
  hoverBorder: "hover:border-primary/50",
  headerGradient: "bg-muted/10",
  badgeClass: "bg-muted text-foreground",
  iconBg: "bg-primary text-primary-foreground",
  iconColor: "text-primary-foreground",
  topStripe: "bg-primary",
  checkColor: "text-primary",
  benefitBg: "bg-muted/30 border-border",
  buttonClass: "bg-primary text-primary-foreground hover:bg-primary/90",
  cornerGlow: "bg-primary/5",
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
            <Link to="/" className="inline-flex items-center text-xs sm:text-sm text-muted-foreground hover:text-primary mb-4 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center mb-3 shadow-inner">
              <UserPlus className="h-7 w-7 text-primary" />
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
                const theme = ROLE_THEMES[card.role] || DEFAULT_THEME;
                const Icon = theme.icon;

                return (
                  <Card
                    key={card.id}
                    className={`flex flex-col justify-between hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border-2 ${theme.cardBorder} ${theme.hoverBorder} relative overflow-hidden bg-card`}
                  >
                    {/* Top colored accent stripe */}
                    <div className={`h-1.5 w-full ${theme.topStripe}`} />

                    {/* Corner ambient glow */}
                    <div className={`absolute top-0 right-0 w-32 h-32 ${theme.cornerGlow} rounded-bl-full pointer-events-none blur-xl`} />

                    <div>
                      <CardHeader className={`pb-3 ${theme.headerGradient} border-b`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className={`h-11 w-11 rounded-xl ${theme.iconBg} flex items-center justify-center ${theme.iconColor}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
                              {theme.levelBadge}
                            </span>
                            {card.badge_text && (
                              <Badge className={`font-semibold border text-xs ${theme.badgeClass}`}>
                                {card.badge_text}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <CardTitle className="text-lg sm:text-xl font-bold mt-1">
                          {card.title}
                        </CardTitle>
                        {card.subtitle && (
                          <CardDescription className="text-xs font-medium text-foreground/80 mt-0.5">
                            {card.subtitle}
                          </CardDescription>
                        )}
                      </CardHeader>

                      <CardContent className="space-y-4 pt-4 text-xs sm:text-sm">
                        <p className="text-muted-foreground leading-relaxed">
                          {card.description}
                        </p>

                        {/* Benefits & Earnings */}
                        {card.benefits?.length > 0 && (
                          <div className={`p-2.5 rounded-lg border ${theme.benefitBg} space-y-1.5`}>
                            <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                              <Gift className="h-3.5 w-3.5 text-primary" />
                              Benefits & Earnings:
                            </span>
                            <ul className="space-y-1 text-xs text-foreground/90">
                              {card.benefits.map((benefit, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <span className={`font-bold ${theme.checkColor}`}>✓</span>
                                  <span>{benefit}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Responsibilities */}
                        {card.responsibilities?.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            <span className="font-semibold text-xs text-foreground block">
                              Key Responsibilities:
                            </span>
                            <ul className="space-y-1 text-xs text-muted-foreground">
                              {card.responsibilities.map((resp, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 className={`h-3.5 w-3.5 ${theme.checkColor} shrink-0 mt-0.5`} />
                                  <span>{resp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Requirements */}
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

                    <CardFooter className="pt-3 pb-4">
                      <Button
                        className={`w-full font-semibold transition-all duration-200 ${theme.buttonClass}`}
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
