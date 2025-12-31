import { useEffect, useState } from 'react';
import Logo from '@/components/Logo';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, LayoutDashboard, User, Palette, Briefcase, Zap, Settings, Workflow, BarChart3, CreditCard, Sparkles, HelpCircle, Eye, Award, TrendingUp, MessageSquare } from 'lucide-react';
import { WorkflowsTab } from '@/components/dashboard/WorkflowsTab';
import { IntegrationsTab } from '@/components/dashboard/IntegrationsTab';
import { CaseStudiesTab } from '@/components/dashboard/CaseStudiesTab';
import { ProfileTab } from '@/components/dashboard/ProfileTab';
import { AnalyticsTab } from '@/components/dashboard/AnalyticsTab';
import { MessagesTab } from '@/components/dashboard/MessagesTab';
import { AppearanceTab } from '@/components/dashboard/AppearanceTab';
import { SubscriptionTab } from '@/components/dashboard/SubscriptionTab';
import { useSubscription } from '@/hooks/useSubscription';

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  theme?: string | null;
  font?: string | null;
  profile_views?: number;
  contact_clicks?: number;
  cv_downloads?: number;
}

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const { isPro } = useSubscription();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workflowCount, setWorkflowCount] = useState(0);

  const currentTab = searchParams.get('tab') || 'workflows';

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchWorkflowCount();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
    }
  };

  const fetchWorkflowCount = async () => {
    if (!user) return;
    const { count } = await supabase
      .from('workflows')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);
    setWorkflowCount(count || 0);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="flex flex-col items-center gap-4">
          <div className="relative animate-pulse">
            <Logo iconClassName="w-12 h-12" withText={false} />
          </div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <Logo />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/certification-request">
              <Button variant="outline" size="sm" className="gap-2 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 transition-all">
                <Award className="w-4 h-4" />
                <span className="hidden sm:inline">Certification</span>
              </Button>
            </Link>

            {!isPro && (
              <Button
                size="sm"
                onClick={() => handleTabChange('subscription')}
                className="gap-2 bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Passer Pro</span>
              </Button>
            )}

            {isPro ? (
              <Button variant="ghost" className="gap-2 text-primary hover:text-primary/80" onClick={() => window.location.href = 'mailto:support@autofolio.app?subject=Support%20Prioritaire%20Pro'}>
                <Sparkles className="w-4 h-4" />
                Support Prioritaire
              </Button>
            ) : (
              <Button variant="ghost" className="gap-2 text-muted-foreground" onClick={() => window.location.href = 'mailto:contact@autofolio.app'}>
                <HelpCircle className="w-4 h-4" />
                Aide
              </Button>
            )}
            {profile?.username && (
              <Link to={`/portfolio/${profile.username}`} target="_blank">
                <Button size="sm" className="gap-2 gradient-primary shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">Voir mon portfolio</span>
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2 text-muted-foreground hover:text-foreground">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Déconnexion</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 md:px-6 py-8">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16 border-2 border-primary/20 shadow-lg">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-xl">
                  {profile?.full_name?.charAt(0) || <User className="w-6 h-6" />}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold mb-1">
                  Bonjour, {profile?.full_name || 'Automatiseur'}
                </h1>
                <p className="text-muted-foreground">
                  Gérez votre portfolio et attirez de nouveaux clients
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link to="/top-portfolios">
                <Button variant="outline" size="sm" className="gap-2 hover:border-primary/50">
                  <TrendingUp className="w-4 h-4" />
                  <span className="hidden sm:inline">Top portfolios</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>


        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
          <div className="bg-card rounded-2xl border border-border/50 p-1.5 max-w-fit">
            <TabsList className="bg-transparent gap-1 h-auto p-0">
              <TabsTrigger
                value="workflows"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <Workflow className="w-4 h-4" />
                <span className="hidden sm:inline">Workflows</span>
              </TabsTrigger>
              <TabsTrigger
                value="integrations"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Intégrations</span>
              </TabsTrigger>
              <TabsTrigger
                value="cases"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <Briefcase className="w-4 h-4" />
                <span className="hidden sm:inline">Cas clients</span>
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
                {!isPro && <div className="ml-1 text-[10px] bg-primary/10 text-primary px-1.5 rounded-sm">PRO</div>}
              </TabsTrigger>
              <TabsTrigger
                value="appearance"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">Apparence</span>
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Profil</span>
              </TabsTrigger>
              <TabsTrigger
                value="messages"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Messages</span>
              </TabsTrigger>
              <TabsTrigger
                value="subscription"
                className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 transition-all"
              >
                <CreditCard className="w-4 h-4" />
                <span className="hidden sm:inline">Abonnement</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="workflows" className="mt-6">
            <WorkflowsTab userId={user.id} />
          </TabsContent>

          <TabsContent value="integrations" className="mt-6">
            <IntegrationsTab userId={user.id} />
          </TabsContent>

          <TabsContent value="cases" className="mt-6">
            <CaseStudiesTab userId={user.id} />
          </TabsContent>


          <TabsContent value="analytics" className="mt-6">
            {isPro ? (
              <AnalyticsTab profileId={profile?.id} />
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 bg-card rounded-xl border border-border/50 p-8">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <BarChart3 className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Analytics Pro</h3>
                  <p className="text-muted-foreground max-w-sm mt-2">
                    Accédez aux statistiques détaillées de votre portfolio : vues, clics, téléchargements de CV.
                  </p>
                </div>
                <Button onClick={() => handleTabChange('subscription')}>
                  Passer Pro pour débloquer
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="appearance" className="mt-6">
            <AppearanceTab
              profileId={profile?.id}
              currentTheme={profile?.theme || 'default'}
              currentFont={profile?.font || 'inter'}
              onUpdate={fetchProfile}
            />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <ProfileTab profile={profile} onUpdate={fetchProfile} />
          </TabsContent>

          <TabsContent value="subscription" className="mt-6">
            <SubscriptionTab />
          </TabsContent>

          <TabsContent value="messages" className="mt-6">
            <MessagesTab profileId={profile?.id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}