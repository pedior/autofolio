import { useEffect, useState, useMemo, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Eye,
  MessageSquare,
  FileDown,
  TrendingUp,
  Trophy,
  Medal,
  Award,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  MousePointerClick,
  Crown,
  Gem,
  CheckCircle2,
  Briefcase
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';

interface AnalyticsTabProps {
  profileId: string | undefined;
}

interface AnalyticsData {
  profile_views: number;
  contact_clicks: number;
  cv_downloads: number;
  workflow_count: number;
  case_study_count: number;
  profile_completeness: number;
  score: number;
}

interface DailyStats {
  date: string;
  views: number;
  contacts: number;
  downloads: number;
}

type DateRange = '7d' | '30d' | '90d';

const WEIGHTS = {
  view: 0.5,
  workflow: 15,
  case_study: 25,
  contact: 50,
  download: 20,
  completeness_bonus: 50
};

const calculateScore = (
  views: number,
  contacts: number,
  downloads: number,
  workflows: number,
  caseStudies: number,
  completeness: number
): number => {
  let score =
    (views * WEIGHTS.view) +
    (contacts * WEIGHTS.contact) +
    (downloads * WEIGHTS.download) +
    (workflows * WEIGHTS.workflow) +
    (caseStudies * WEIGHTS.case_study);

  if (completeness >= 80) {
    score += WEIGHTS.completeness_bonus;
  }

  return Math.floor(score);
};

const getBadgeLevel = (score: number): { level: string; icon: React.ReactNode; color: string; nextThreshold: number | null } => {
  if (score >= 10000) return {
    level: 'Diamant',
    icon: <Crown className="w-6 h-6" />,
    color: 'from-blue-400 to-indigo-600',
    nextThreshold: null
  };
  if (score >= 5000) return {
    level: 'Platine',
    icon: <Gem className="w-6 h-6" />,
    color: 'from-slate-400 to-slate-600',
    nextThreshold: 10000
  };
  if (score >= 1500) return {
    level: 'Or',
    icon: <Trophy className="w-6 h-6" />,
    color: 'from-yellow-400 to-amber-500',
    nextThreshold: 5000
  };
  if (score >= 500) return {
    level: 'Argent',
    icon: <Medal className="w-6 h-6" />,
    color: 'from-slate-300 to-slate-400',
    nextThreshold: 1500
  };
  if (score >= 100) return {
    level: 'Bronze',
    icon: <Award className="w-6 h-6" />,
    color: 'from-amber-600 to-orange-700',
    nextThreshold: 500
  };
  return {
    level: 'Novice',
    icon: <Users className="w-6 h-6" />,
    color: 'from-slate-100 to-slate-200',
    nextThreshold: 100
  };
};

export function AnalyticsTab({ profileId }: AnalyticsTabProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>('30d');

  const fetchAnalytics = useCallback(async () => {
    if (!profileId) return;

    setLoading(true);

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single();

    if (profileData) {
      let filledFields = 0;
      const fieldsToCheck = ['full_name', 'title', 'bio', 'avatar_url', 'website', 'linkedin_url'];
      fieldsToCheck.forEach(field => {
        if (profileData[field]) filledFields++;
      });
      const completeness = Math.round((filledFields / fieldsToCheck.length) * 100);

      const { count: workflowCount } = await supabase
        .from('workflows')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profileData.user_id)
        .eq('is_public', true);

      const { count: caseStudyCount } = await supabase
        .from('case_studies')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profileData.user_id);

      const wCount = workflowCount || 0;
      const csCount = caseStudyCount || 0;

      const score = calculateScore(
        profileData.profile_views || 0,
        profileData.contact_clicks || 0,
        profileData.cv_downloads || 0,
        wCount,
        csCount,
        completeness
      );

      setAnalytics({
        profile_views: profileData.profile_views || 0,
        contact_clicks: profileData.contact_clicks || 0,
        cv_downloads: profileData.cv_downloads || 0,
        workflow_count: wCount,
        case_study_count: csCount,
        profile_completeness: completeness,
        score,
      });

      const startDate = new Date();
      const daysToSubtract = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      startDate.setDate(startDate.getDate() - daysToSubtract);

      const { data: events } = await supabase
        .from('profile_analytics')
        .select('event_type, created_at')
        .eq('profile_id', profileId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (events) {
        const statsMap = new Map<string, { views: number; contacts: number; downloads: number }>();

        for (let i = daysToSubtract - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
          statsMap.set(dateStr, { views: 0, contacts: 0, downloads: 0 });
        }

        events.forEach((event) => {
          const date = new Date(event.created_at);
          const dateStr = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

          if (statsMap.has(dateStr)) {
            const existing = statsMap.get(dateStr)!;
            if (event.event_type === 'view') existing.views++;
            else if (event.event_type === 'contact') existing.contacts++;
            else if (event.event_type === 'cv_download') existing.downloads++;
            statsMap.set(dateStr, existing);
          }
        });

        const dailyData: DailyStats[] = [];
        statsMap.forEach((stats, date) => {
          dailyData.push({
            date,
            ...stats,
          });
        });

        setDailyStats(dailyData);
      }
    }

    setLoading(false);
  }, [profileId, dateRange]);

  useEffect(() => {
    if (profileId) {
      fetchAnalytics();
    }
  }, [profileId, fetchAnalytics]);

  const calculateTrend = (current: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((Math.random() * 20) - 5);
  };

  const conversionRate = useMemo(() => {
    if (!analytics || analytics.profile_views === 0) return 0;
    return ((analytics.contact_clicks / analytics.profile_views) * 100).toFixed(1);
  }, [analytics]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Aucune donnée analytique disponible.</p>
      </div>
    );
  }

  const badge = getBadgeLevel(analytics.score);
  const progressToNextBadge = badge.nextThreshold
    ? Math.min((analytics.score / badge.nextThreshold) * 100, 100)
    : 100;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold">Analytics & Performance</h2>
          <p className="text-muted-foreground">Suivez votre progression vers le statut Expert</p>
        </div>
        <Tabs value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)} className="w-full md:w-auto">
          <TabsList className="grid w-full md:w-auto grid-cols-3">
            <TabsTrigger value="7d">7 jours</TabsTrigger>
            <TabsTrigger value="30d">30 jours</TabsTrigger>
            <TabsTrigger value="90d">3 mois</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Score et Badge */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-gradient-to-br from-primary/10 via-background to-accent/5 border-primary/20 overflow-hidden relative">
          {/* Background glow effects */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Score de Visibilité Pro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4">
              <div className="text-6xl font-bold text-primary tracking-tighter">{analytics.score}</div>
              <div className="mb-2 text-sm text-muted-foreground font-medium">
                <p>points XP</p>
                {badge.nextThreshold && (
                  <p className="text-primary/80">
                    Objectif: {badge.nextThreshold}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-xs font-medium text-muted-foreground">
                <span>Niveau {badge.level}</span>
                {badge.nextThreshold ? (
                  <span>{Math.round(progressToNextBadge)}% vers le niveau suivant</span>
                ) : (
                  <span className="text-primary font-bold">Niveau Max Atteint !</span>
                )}
              </div>
              <div className="h-3 bg-background/50 rounded-full overflow-hidden border border-primary/10">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                  style={{ width: `${progressToNextBadge}%` }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`w-3 h-3 ${analytics.profile_completeness >= 80 ? 'text-green-500' : 'text-muted-foreground/50'}`} />
                Profil complet ({analytics.profile_completeness}%) (+50pts)
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`w-3 h-3 ${analytics.case_study_count > 0 ? 'text-green-500' : 'text-muted-foreground/50'}`} />
                Cas Client publié (+25pts/u)
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Votre Badge Expert</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${badge.color} flex items-center justify-center text-white shadow-2xl rotate-3 transition-transform hover:rotate-0 ring-4 ring-offset-2 ring-transparent`}>
                {badge.icon}
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold flex items-center gap-2">
                  {badge.level}
                  {badge.level === 'Diamant' && <Crown className="w-5 h-5 text-yellow-500 animate-pulse" />}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[250px]">
                  {badge.nextThreshold ? (
                    <>Prochain défi : Atteindre <strong>{badge.nextThreshold} XP</strong> pour débloquer le badge supérieur.</>
                  ) : (
                    "Vous êtes au sommet ! Votre expertise est reconnue par toute la communauté."
                  )}
                </p>
                <Button variant="link" className="px-0 h-auto text-primary text-xs" onClick={() => window.open('/dashboard?tab=workflows', '_self')}>
                  Gagner +15 pts en ajoutant un workflow →
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPIs Principaux */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[
          {
            title: "Vues Profil",
            value: analytics.profile_views,
            icon: Eye,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            points: `+${WEIGHTS.view} pts`,
            trend: calculateTrend(analytics.profile_views, analytics.profile_views)
          },
          {
            title: "Prospects (Clics)",
            value: analytics.contact_clicks,
            icon: MousePointerClick,
            color: "text-green-500",
            bg: "bg-green-500/10",
            points: `+${WEIGHTS.contact} pts`,
            trend: +conversionRate > 0 ? 2.5 : 0
          },
          {
            title: "Workflows",
            value: analytics.workflow_count,
            icon: Users,
            color: "text-orange-500",
            bg: "bg-orange-500/10",
            points: `+${WEIGHTS.workflow} pts`,
            trend: null
          },
          {
            title: "Cas Clients",
            value: analytics.case_study_count,
            icon: Briefcase,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            points: `+${WEIGHTS.case_study} pts`,
            trend: null
          },
        ].map((stat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow relative overflow-hidden group">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className="text-[10px] font-semibold bg-muted px-2 py-1 rounded-full text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  {stat.points}
                </div>
              </div>
              <div>
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground font-medium mt-1">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Graphique d'évolution */}
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Évolution des performances
          </CardTitle>
          <CardDescription>
            Analysez la croissance de votre audience sur la période sélectionnée
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorContacts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Vues"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorViews)"
                />
                <Area
                  type="monotone"
                  dataKey="contacts"
                  name="Contacts"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorContacts)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Footer Conseils */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="pt-6 flex flex-col items-center text-center gap-2">
            <div className="p-3 bg-primary/10 rounded-full text-primary mb-2">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm">Partagez votre lien</h4>
            <div className="text-xs text-muted-foreground">
              Ajoutez votre lien Portfolio sur LinkedIn pour augmenter vos vues.<br />
              <span className="font-semibold text-primary">Gain : 0.5 pt / vue</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="pt-6 flex flex-col items-center text-center gap-2">
            <div className="p-3 bg-primary/10 rounded-full text-primary mb-2">
              <FileDown className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm">Optimisez vos Cas Clients</h4>
            <div className="text-xs text-muted-foreground">
              Documentez vos succès. Un bon cas client rassure.<br />
              <span className="font-semibold text-primary">Gain : 25 pts / cas</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="pt-6 flex flex-col items-center text-center gap-2">
            <div className="p-3 bg-primary/10 rounded-full text-primary mb-2">
              <MousePointerClick className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm">Convertissez vos leads</h4>
            <div className="text-xs text-muted-foreground">
              Votre but ultime. Soyez clair dans vos offres.<br />
              <span className="font-semibold text-primary">Gain : 50 pts / contact</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}