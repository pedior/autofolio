import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/Logo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, User, ArrowLeft, Trophy, Medal, Award, Eye, MessageSquare, FileDown, LayoutDashboard, Crown, Gem, Users } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface PortfolioPreview {
  user_id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  workflow_count: number;
  case_study_count: number;
  profile_views: number;
  contact_clicks: number;
  cv_downloads: number;
  score: number;
}

const cardColors = [
  'bg-amber-100 dark:bg-amber-900/30',
  'bg-orange-100 dark:bg-orange-900/30',
  'bg-teal-100 dark:bg-teal-900/30',
  'bg-blue-100 dark:bg-blue-900/30',
  'bg-purple-100 dark:bg-purple-900/30',
  'bg-rose-100 dark:bg-rose-900/30',
  'bg-emerald-100 dark:bg-emerald-900/30',
  'bg-background',
];

const WEIGHTS = {
  view: 0.5,
  workflow: 15,
  case_study: 25,
  contact: 50,
  download: 20,
  completeness_bonus: 50
};

const calculateScore = (
  workflows: number,
  caseStudies: number,
  views: number,
  contacts: number,
  downloads: number,
  profileData: any
): number => {
  let score =
    (views * WEIGHTS.view) +
    (contacts * WEIGHTS.contact) +
    (downloads * WEIGHTS.download) +
    (workflows * WEIGHTS.workflow) +
    (caseStudies * WEIGHTS.case_study);

  if (profileData.full_name && profileData.avatar_url && profileData.title) {
    score += WEIGHTS.completeness_bonus;
  }

  return Math.floor(score);
};

const getBadgeLevel = (score: number): 'diamond' | 'platinum' | 'gold' | 'silver' | 'bronze' | 'novice' | null => {
  if (score >= 10000) return 'diamond';
  if (score >= 5000) return 'platinum';
  if (score >= 1500) return 'gold';
  if (score >= 500) return 'silver';
  if (score >= 100) return 'bronze';
  return 'novice';
};

export default function TopPortfolios() {
  const { user } = useAuth();
  const [portfolios, setPortfolios] = useState<PortfolioPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllPortfolios();
  }, []);

  const fetchAllPortfolios = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, username, full_name, avatar_url, profile_views, contact_clicks, cv_downloads')
      .not('username', 'is', null);

    if (!profiles) {
      setLoading(false);
      return;
    }

    const portfoliosWithScores = await Promise.all(
      profiles.map(async (profile) => {
        const { count: workflowCount } = await supabase
          .from('workflows')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', profile.user_id)
          .eq('is_public', true);

        const { count: caseStudyCount } = await supabase
          .from('case_studies')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', profile.user_id);

        const wCount = workflowCount || 0;
        const csCount = caseStudyCount || 0;

        const score = calculateScore(
          wCount,
          csCount,
          profile.profile_views || 0,
          profile.contact_clicks || 0,
          profile.cv_downloads || 0,
          profile
        );

        return {
          ...profile,
          workflow_count: wCount,
          case_study_count: csCount,
          profile_views: profile.profile_views || 0,
          contact_clicks: profile.contact_clicks || 0,
          cv_downloads: profile.cv_downloads || 0,
          score,
        };
      })
    );

    const sorted = portfoliosWithScores
      .sort((a, b) => b.score - a.score);

    setPortfolios(sorted);
    setLoading(false);
  };

  const getCardColor = (index: number) => {
    return cardColors[index % cardColors.length];
  };

  const getRankBadge = (score: number) => {
    const level = getBadgeLevel(score);

    const BadgeConfig = {
      diamond: { icon: Crown, color: 'from-blue-400 to-indigo-600', text: 'Expert Diamant' },
      platinum: { icon: Gem, color: 'from-slate-400 to-slate-600', text: 'Expert Platine' },
      gold: { icon: Trophy, color: 'from-yellow-400 to-amber-500', text: 'Expert Or' },
      silver: { icon: Medal, color: 'from-slate-300 to-slate-400', text: 'Expert Argent' },
      bronze: { icon: Award, color: 'from-amber-600 to-orange-700', text: 'Expert Bronze' },
      novice: { icon: Users, color: 'from-slate-100 to-slate-200', text: 'Novice' }
    };

    const config = BadgeConfig[level];
    if (!config) return null;

    const Icon = config.icon;

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={`absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br ${config.color} rounded-full flex items-center justify-center shadow-lg border-2 border-background cursor-help`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">{config.text}</p>
          <p className="text-xs text-muted-foreground">Score: {score} pts</p>
        </TooltipContent>
      </Tooltip>
    );
  };

  const getBadgeRingClass = (score: number) => {
    const level = getBadgeLevel(score);
    if (level === 'diamond') return 'ring-2 ring-offset-2 ring-offset-background ring-indigo-500';
    if (level === 'platinum') return 'ring-2 ring-offset-2 ring-offset-background ring-slate-500';
    if (level === 'gold') return 'ring-2 ring-offset-2 ring-offset-background ring-yellow-400';
    if (level === 'silver') return 'ring-2 ring-offset-2 ring-offset-background ring-slate-400';
    if (level === 'bronze') return 'ring-2 ring-offset-2 ring-offset-background ring-amber-600';
    return '';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <Logo />
          </Link>

          {user ? (
            <Link to="/dashboard">
              <Button size="sm" className="rounded-full gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Button>
            </Link>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="rounded-full gap-2">
                Créer mon portfolio
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>

          {/* Title */}
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 text-foreground">
              Les <span className="text-primary">meilleurs experts</span> en automatisation ✨
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-4">
              Classement basé sur l'expertise, la visibilité et l'engagement
            </p>

            {/* Légende des badges */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center">
                  <Crown className="w-3 h-3 text-white" />
                </div>
                <span>Diamant (10k+)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-6 h-6 bg-gradient-to-br from-slate-400 to-slate-600 rounded-full flex items-center justify-center">
                  <Gem className="w-3 h-3 text-white" />
                </div>
                <span>Platine (5k+)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-6 h-6 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center">
                  <Trophy className="w-3 h-3 text-white" />
                </div>
                <span>Or (1.5k+)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-6 h-6 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full flex items-center justify-center">
                  <Medal className="w-3 h-3 text-white" />
                </div>
                <span>Argent (500+)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-6 h-6 bg-gradient-to-br from-amber-600 to-orange-700 rounded-full flex items-center justify-center">
                  <Award className="w-3 h-3 text-white" />
                </div>
                <span>Bronze (100+)</span>
              </div>
            </div>

            {user ? (
              <Link to="/dashboard">
                <Button size="lg" className="rounded-full gap-2 px-8">
                  <LayoutDashboard className="w-4 h-4" />
                  Mon Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/auth">
                <Button size="lg" className="rounded-full gap-2 px-8">
                  Crée ton portfolio
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          )}

          {/* Empty state */}
          {!loading && portfolios.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg mb-4">
                Aucun portfolio pour le moment.
              </p>
              <p className="text-muted-foreground">
                Sois le premier à créer le tien !
              </p>
            </div>
          )}

          {/* Portfolios Grid */}
          {!loading && portfolios.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {portfolios.map((portfolio, index) => (
                <Link
                  key={portfolio.user_id}
                  to={`/portfolio/${portfolio.username}`}
                  className={`relative ${getCardColor(index)} rounded-xl p-4 flex flex-col gap-3 hover:scale-[1.02] hover:shadow-md transition-all duration-200 border border-border/50 ${getBadgeRingClass(portfolio.score)}`}
                >
                  {getRankBadge(portfolio.score)}

                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 border-2 border-background shadow-sm">
                      <AvatarImage src={portfolio.avatar_url || undefined} />
                      <AvatarFallback className="text-sm">
                        {portfolio.full_name?.charAt(0) || <User className="w-5 h-5" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-base truncate text-foreground">
                        {portfolio.full_name || portfolio.username}
                      </p>
                      <span className="inline-block text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                        {portfolio.workflow_count} workflow{portfolio.workflow_count > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      <span>{portfolio.profile_views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>{portfolio.contact_clicks}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileDown className="w-3 h-3" />
                      <span>{portfolio.cv_downloads}</span>
                    </div>
                    <div className="font-semibold text-foreground">
                      {portfolio.score} pts
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}