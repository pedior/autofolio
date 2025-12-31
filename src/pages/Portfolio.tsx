import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import Logo from '@/components/Logo';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getThemeById } from '@/config/themes';
import { getFontById } from '@/config/fonts';
import { PortfolioSEO } from '@/components/portfolio/PortfolioSEO';
import { ContactWidget } from '@/components/portfolio/ContactWidget';
import { CaseStudyModal } from '@/components/portfolio/CaseStudyModal';
import { WorkflowModal } from '@/components/portfolio/WorkflowModal';
import { CertificationBadges } from '@/components/portfolio/CertificationBadges';
import {
  Zap,
  Eye,
  Workflow,
  Briefcase,
  Star,
  Linkedin,
  Twitter,
  Github,
  Globe,
  Quote,
  User,
  Download,
  ArrowRight,
  TrendingUp,
  Mail
} from 'lucide-react';

interface ExtendedProfile extends Profile {
  isOwner?: boolean;
  isPro?: boolean;
}

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  github_url: string | null;
  n8n_cloud_url: string | null;
  cv_url: string | null;
  theme: string | null;
  font: string | null;
  profile_views: number;
  contact_clicks: number;
  cv_downloads: number;
  email?: string | null;
  whatsapp_url?: string | null;
  calendly_url?: string | null;
}

type BadgeType = 'gold' | 'silver' | 'bronze' | null;

const calculateBadge = (workflows: number, views: number, contacts: number, cvDownloads: number): BadgeType => {
  const score = (workflows * 10) + (views * 1) + (contacts * 5) + (cvDownloads * 3);
  if (score >= 100) return 'gold';
  if (score >= 50) return 'silver';
  if (score >= 20) return 'bronze';
  return null;
};

const badgeConfig = {
  gold: { color: 'from-yellow-400 to-amber-500', icon: '🥇', label: 'Gold' },
  silver: { color: 'from-slate-300 to-slate-400', icon: '🥈', label: 'Silver' },
  bronze: { color: 'from-orange-400 to-amber-600', icon: '🥉', label: 'Bronze' },
};

interface WorkflowItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
}

interface Integration {
  id: string;
  name: string;
  icon_url: string | null;
  expertise_level: number;
}

interface CaseStudy {
  id: string;
  title: string;
  description: string | null;
  client_name: string | null;
  client_testimonial: string | null;
  results: string | null;
  image_url: string | null;
  problem?: string | null;
  solution?: string | null;
  benefits?: string[] | null;
  category?: string | null;
  complexity?: string | null;
  time_saved?: string | null;
  target_audience?: string | null;
}

interface Certification {
  id: string;
  badge_type: string;
  badge_name: string;
  description: string | null;
  issued_at: string;
  verification_url: string | null;
  is_active: boolean;
}

export default function Portfolio() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [privateProfile, setPrivateProfile] = useState(false);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowItem | null>(null);
  const viewTracked = useRef(false);

  const trackEvent = useCallback(async (profileId: string, eventType: 'view' | 'contact' | 'cv_download') => {
    try {
      await supabase.from('profile_analytics').insert({
        profile_id: profileId,
        event_type: eventType,
      });
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }, []);

  const handleContactClick = useCallback(() => {
    if (profile?.id) trackEvent(profile.id, 'contact');
  }, [profile?.id, trackEvent]);

  const handleCVDownload = useCallback(() => {
    if (profile?.id) trackEvent(profile.id, 'cv_download');
  }, [profile?.id, trackEvent]);

  useEffect(() => {
    if (username) fetchPortfolioData();
  }, [username]);

  useEffect(() => {
    if (profile?.id && !viewTracked.current) {
      viewTracked.current = true;
      trackEvent(profile.id, 'view');
    }
  }, [profile?.id, trackEvent]);

  const fetchPortfolioData = async () => {
    setLoading(true);

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (!profileData) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setProfile(profileData);

    const [workflowsRes, integrationsRes, casesRes, certificationsRes, subscriptionRes] = await Promise.all([
      supabase.from('workflows').select('*').eq('user_id', profileData.user_id).eq('is_public', true).order('created_at', { ascending: false }),
      supabase.from('integrations').select('*').eq('user_id', profileData.user_id).order('expertise_level', { ascending: false }),
      supabase.from('case_studies').select('*').eq('user_id', profileData.user_id).eq('is_public', true).order('created_at', { ascending: false }),
      supabase.from('certifications').select('*').eq('user_id', profileData.user_id).eq('is_active', true).order('issued_at', { ascending: false }),
      supabase.from('subscriptions').select('plan, status').eq('user_id', profileData.user_id).maybeSingle(),
    ]);

    if (workflowsRes.data) setWorkflows(workflowsRes.data);
    if (integrationsRes.data) setIntegrations(integrationsRes.data);
    if (casesRes.data) setCaseStudies(casesRes.data);
    if (certificationsRes.data) setCertifications(certificationsRes.data);

    const isPro = subscriptionRes.data?.plan === 'pro' && (subscriptionRes.data?.status === 'active' || subscriptionRes.data?.status === 'trialing');

    const { data: { user: currentUser } } = await supabase.auth.getUser();
    const isOwner = currentUser?.id === profileData.user_id;

    setProfile({ ...profileData, isOwner, isPro } as ExtendedProfile);
    setLoading(false);
  };

  const theme = getThemeById(profile?.theme || 'default');
  const font = getFontById(profile?.font || 'inter');

  useEffect(() => {
    if (profile?.font) {
      const linkId = `portfolio-font-${font.id}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${font.googleFont}&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [profile?.font, font]);

  const themeStyles = {
    '--background': theme.colors.background,
    '--foreground': theme.colors.foreground,
    '--primary': theme.colors.primary,
    '--primary-foreground': theme.colors.primaryForeground,
    '--secondary': theme.colors.secondary,
    '--secondary-foreground': theme.colors.secondaryForeground,
    '--muted': theme.colors.muted,
    '--muted-foreground': theme.colors.mutedForeground,
    '--accent': theme.colors.accent,
    '--accent-foreground': theme.colors.accentForeground,
    '--border': theme.colors.border,
    '--card': theme.colors.card,
    '--card-foreground': theme.colors.cardForeground,
  } as React.CSSProperties;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Logo withText={false} iconClassName="w-6 h-6" />
            </div>
          </div>
          <p className="text-muted-foreground animate-pulse">Chargement du portfolio...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <Logo withText={false} iconClassName="w-24 h-24 text-muted-foreground opacity-50" />
          </div>
          <h1 className="text-3xl font-display font-bold mb-3">Portfolio introuvable</h1>
          <p className="text-muted-foreground mb-8 max-w-md">
            Ce portfolio n'existe pas ou a été supprimé.
          </p>
          <Link to="/">
            <Button size="lg" className="gap-2">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (privateProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <User className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold mb-3">Profil Privé</h1>
          <p className="text-muted-foreground mb-8 max-w-md">
            Ce portfolio n'est pas encore visible publiquement.
          </p>
          <Link to="/">
            <Button size="lg" className="gap-2">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Workflows', value: workflows.length, icon: Workflow },
    { label: 'Intégrations', value: integrations.length, icon: Zap },
    { label: 'Cas clients', value: caseStudies.length, icon: Briefcase },
  ];

  return (
    <div className="min-h-screen bg-background" style={{ ...themeStyles, fontFamily: font.family }}>


      {/* SEO Component */}
      <PortfolioSEO
        profile={profile}
        workflowCount={workflows.length}
        integrationCount={integrations.length}
      />

      {/* Contact Widget */}
      <ContactWidget profile={profile} onContactClick={handleContactClick} />

      {/* Case Study Modal */}
      <CaseStudyModal
        caseStudy={selectedCaseStudy}
        isOpen={!!selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
      />

      {/* Workflow Modal */}
      <WorkflowModal
        workflow={selectedWorkflow}
        isOpen={!!selectedWorkflow}
        onClose={() => setSelectedWorkflow(null)}
      />
      {/* Floating Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3">
        <div className="container mx-auto max-w-6xl">
          <div className="glass rounded-2xl px-4 py-2.5 flex items-center justify-between shadow-lg">
            <Link to="/" className="hover:opacity-90 transition-opacity">
              <Logo />
            </Link>

            <div className="flex items-center gap-2">
              {profile?.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 hover:bg-primary/10 hover:text-primary">
                    <Linkedin className="w-4 h-4" />
                  </Button>
                </a>
              )}
              {profile?.github_url && (
                <a href={profile.github_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 hover:bg-primary/10 hover:text-primary">
                    <Github className="w-4 h-4" />
                  </Button>
                </a>
              )}
              {profile?.twitter_url && (
                <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 hover:bg-primary/10 hover:text-primary">
                    <Twitter className="w-4 h-4" />
                  </Button>
                </a>
              )}
              {profile?.website_url && (
                <a href={profile.website_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="outline" size="sm" className="rounded-full gap-2 hidden sm:flex">
                    <Globe className="w-4 h-4" />
                    Site web
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 px-4 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto max-w-4xl">
          <div className="flex flex-col items-center text-center">
            {/* Avatar with Glow */}
            <div className="relative mb-8 opacity-0 animate-scale-in">
              <div className="absolute inset-0 rounded-full gradient-primary blur-xl opacity-40 animate-pulse-slow" />
              <Avatar className="w-36 h-36 border-4 border-background shadow-2xl relative">
                <AvatarImage src={profile?.avatar_url || undefined} className="object-cover" />
                <AvatarFallback className="text-4xl font-display bg-gradient-to-br from-primary/20 to-accent/20">
                  {profile?.full_name?.charAt(0) || <User className="w-14 h-14" />}
                </AvatarFallback>
              </Avatar>
              {(() => {
                const badge = calculateBadge(
                  workflows.length,
                  profile?.profile_views || 0,
                  profile?.contact_clicks || 0,
                  profile?.cv_downloads || 0
                );
                if (badge) {
                  return (
                    <div
                      className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br ${badgeConfig[badge].color} flex items-center justify-center shadow-lg`}
                      title={`Badge ${badgeConfig[badge].label}`}
                    >
                      <span className="text-lg">{badgeConfig[badge].icon}</span>
                    </div>
                  );
                }
                return null;
              })()}
            </div>

            {/* Name & Bio */}
            <div className="space-y-4 opacity-0 animate-fade-in stagger-1">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight flex items-center justify-center gap-3">
                {profile?.full_name || 'Expert Automatisation'}
                {(profile as ExtendedProfile)?.isPro && (
                  <span className="bg-primary text-primary-foreground text-sm px-2 py-1 rounded-md font-bold tracking-wider shadow-glow transform -translate-y-2">
                    PRO
                  </span>
                )}
              </h1>

              {/* Certification Badges */}
              {certifications.length > 0 && (
                <div className="flex justify-center">
                  <CertificationBadges certifications={certifications} size="md" showLabels={true} />
                </div>
              )}

              <div className="flex items-center justify-center gap-2 text-primary">
                <Zap className="w-5 h-5" />
                <span className="font-medium">Spécialiste Automatisation</span>
              </div>

              {profile?.bio && (
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>

            {/* Stats Pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-8 opacity-0 animate-fade-in stagger-2">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 px-4 py-2 rounded-full glass-card hover-lift"
                >
                  <stat.icon className="w-4 h-4 text-primary" />
                  <span className="font-bold">{stat.value}</span>
                  <span className="text-muted-foreground text-sm">{stat.label}</span>
                </div>
              ))}
            </div>

            {/* CTAB */}
            <div className="flex flex-wrap justify-center gap-3 mt-8 opacity-0 animate-fade-in stagger-3">
              {profile?.cv_url && (
                <a href={profile.cv_url} target="_blank" rel="noopener noreferrer" onClick={handleCVDownload}>
                  <Button size="lg" className="rounded-full gap-2 shadow-glow hover:shadow-glow-lg transition-all">
                    <Download className="w-4 h-4" />
                    Télécharger mon CV
                  </Button>
                </a>
              )}
              {profile?.n8n_cloud_url && (
                <a href={profile.n8n_cloud_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="outline" size="lg" className="rounded-full gap-2 hover:bg-primary/10 hover:border-primary/50 transition-all">
                    <Zap className="w-4 h-4" />
                    Mon profil Cloud
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Integrations */}
      {integrations.length > 0 && (
        <section className="py-16 px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-transparent -z-10" />

          <div className="container mx-auto max-w-5xl">
            <div className="text-center mb-10 opacity-0 animate-fade-in">
              <Badge variant="secondary" className="mb-4 px-4 py-1.5 rounded-full">
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                Stack Technique
              </Badge>
              <h2 className="text-3xl md:text-4xl font-display font-bold">
                Intégrations maîtrisées
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {integrations.map((integration, index) => (
                <div
                  key={integration.id}
                  className="group flex items-center gap-3 px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-glow transition-all duration-300 hover-lift opacity-0 animate-scale-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center overflow-hidden">
                    {integration.icon_url ? (
                      <img src={integration.icon_url} alt="" className="w-6 h-6 object-contain" />
                    ) : (
                      <Zap className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div>
                    <span className="font-semibold block">{integration.name}</span>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <Star
                          key={level}
                          className={`w-3 h-3 transition-colors ${level <= integration.expertise_level
                            ? 'fill-primary text-primary'
                            : 'text-muted-foreground/30'
                            }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Workflows */}
      {workflows.length > 0 && (
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12 opacity-0 animate-fade-in">
              <Badge variant="secondary" className="mb-4 px-4 py-1.5 rounded-full">
                <Workflow className="w-3.5 h-3.5 mr-1.5" />
                Automatisations
              </Badge>
              <h2 className="text-3xl md:text-4xl font-display font-bold">
                Mes Workflows
              </h2>
              <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
                Découvrez mes réalisations en automatisation
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workflows.map((workflow, index) => (
                <Card
                  key={workflow.id}
                  className="group overflow-hidden border-border hover:border-primary/50 transition-all duration-300 hover-lift opacity-0 animate-fade-in-up cursor-pointer"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => setSelectedWorkflow(workflow)}
                >
                  <div className="aspect-video bg-gradient-to-br from-secondary to-muted overflow-hidden relative">
                    {workflow.image_url ? (
                      <>
                        <img
                          src={workflow.image_url}
                          alt={`Capture du workflow ${workflow.title}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-background/40 backdrop-blur-sm">
                          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center text-primary-foreground">
                            <ArrowRight className="w-5 h-5" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 group-hover:scale-105 transition-transform">
                        <Workflow className="w-12 h-12 text-muted-foreground/40 group-hover:text-primary/60 transition-colors" />
                        <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">Voir les détails</span>
                      </div>
                    )}
                  </div>

                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="font-display font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{workflow.title}</h3>
                      {workflow.category && (
                        <Badge variant="secondary" className="shrink-0 text-xs">
                          {workflow.category}
                        </Badge>
                      )}
                    </div>
                    {workflow.description && (
                      <p className="text-muted-foreground text-sm line-clamp-2">{workflow.description}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Case Studies */}
      {caseStudies.length > 0 && (
        <section className="py-16 px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent -z-10" />

          <div className="container mx-auto max-w-5xl">
            <div className="text-center mb-12 opacity-0 animate-fade-in">
              <Badge variant="secondary" className="mb-4 px-4 py-1.5 rounded-full">
                <Briefcase className="w-3.5 h-3.5 mr-1.5" />
                Témoignages
              </Badge>
              <h2 className="text-3xl md:text-4xl font-display font-bold">
                Cas Clients
              </h2>
              <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
                Des résultats concrets pour mes clients
              </p>
            </div>

            <div className="space-y-8">
              {caseStudies.map((caseStudy, index) => (
                <Card
                  key={caseStudy.id}
                  className="overflow-hidden border-border hover:border-primary/30 transition-all duration-300 opacity-0 animate-fade-in-up cursor-pointer"
                  style={{ animationDelay: `${index * 0.15}s` }}
                  onClick={() => setSelectedCaseStudy(caseStudy)}
                >
                  <div className="flex flex-col lg:flex-row">
                    {caseStudy.image_url && (
                      <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden">
                        <img
                          src={caseStudy.image_url}
                          alt={caseStudy.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardContent className={`p-6 lg:p-8 flex flex-col justify-center ${caseStudy.image_url ? 'lg:w-3/5' : 'w-full'}`}>
                      <div className="flex items-center gap-2 mb-3">
                        {caseStudy.client_name && (
                          <Badge variant="outline" className="text-xs font-normal">
                            {caseStudy.client_name}
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-xl lg:text-2xl font-display font-bold mb-3">{caseStudy.title}</h3>

                      {caseStudy.description && (
                        <p className="text-muted-foreground mb-4">{caseStudy.description}</p>
                      )}

                      {caseStudy.results && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 mb-4">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground block">Résultats</span>
                            <span className="font-semibold text-primary">{caseStudy.results}</span>
                          </div>
                        </div>
                      )}

                      {caseStudy.client_testimonial && (
                        <blockquote className="relative pl-6 border-l-2 border-primary/50 italic text-muted-foreground">
                          <Quote className="w-8 h-8 absolute -left-4 -top-2 text-primary/20" />
                          <p className="relative z-10">"{caseStudy.client_testimonial}"</p>
                          {caseStudy.client_name && (
                            <footer className="mt-3 not-italic">
                              <span className="font-semibold text-foreground">— {caseStudy.client_name}</span>
                            </footer>
                          )}
                        </blockquote>
                      )}
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-t from-primary/10 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto max-w-3xl text-center">
          <div className="glass-card rounded-3xl p-8 md:p-12 border border-border/50 shadow-2xl opacity-0 animate-fade-in-up">
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
              <Mail className="w-8 h-8 text-primary-foreground" />
            </div>

            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Prêt à automatiser ?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Discutons de votre projet et découvrons ensemble comment l'automatisation peut transformer votre business.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              {profile?.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button size="lg" className="rounded-full gap-2 shadow-glow hover:shadow-glow-lg transition-all">
                    <Linkedin className="w-4 h-4" />
                    Me contacter
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
              )}
              {profile?.website_url && (
                <a href={profile.website_url} target="_blank" rel="noopener noreferrer" onClick={handleContactClick}>
                  <Button variant="outline" size="lg" className="rounded-full gap-2">
                    <Globe className="w-4 h-4" />
                    Visiter mon site
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <span className="text-sm font-medium">Créé avec</span>
              <Logo className="scale-75 origin-left" />
            </Link>

            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {profile?.full_name || 'Autofolio'}. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
