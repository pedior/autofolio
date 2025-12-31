import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, Menu, X, User, LayoutDashboard } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import FeaturesSection from '@/components/landing/FeaturesSection';
import PricingSection from '@/components/landing/PricingSection';
import FAQSection from '@/components/landing/FAQSection';
import TopPortfoliosSection from '@/components/landing/TopPortfoliosSection';
import Footer from '@/components/landing/Footer';

interface TopProfile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  profile_views: number;
  contact_clicks: number;
  cv_downloads: number;
}

export default function Index() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topProfiles, setTopProfiles] = useState<TopProfile[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    fetchSocialProof();
  }, []);

  const fetchSocialProof = async () => {

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, profile_views, contact_clicks, cv_downloads')
      .not('username', 'is', null)
      .order('profile_views', { ascending: false })
      .limit(4);

    if (profiles) {

      const sortedProfiles = profiles.sort((a, b) => {
        const scoreA = (a.profile_views * 1) + (a.contact_clicks * 5) + (a.cv_downloads * 3);
        const scoreB = (b.profile_views * 1) + (b.contact_clicks * 5) + (b.cv_downloads * 3);
        return scoreB - scoreA;
      });
      setTopProfiles(sortedProfiles);
    }

    const { count } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    if (count !== null) {
      setTotalUsers(count);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="hover:opacity-95 transition-opacity">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#fonctionnalites" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Fonctionnalités
            </a>
            <a href="#tarifs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Tarifs
            </a>
            <Link to="/top-portfolios" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Top portfolios
            </Link>
            <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {!loading && (
              user ? (
                <Link to="/dashboard" className="hidden md:block">
                  <Button
                    size="sm"
                    className="rounded-full gap-2 font-semibold px-5 bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to="/auth" className="hidden md:block">
                  <Button
                    size="sm"
                    className="rounded-full gap-2 font-semibold px-5 bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    Connexion
                  </Button>
                </Link>
              )
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-background border-t border-border">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
              <a
                href="#fonctionnalites"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Fonctionnalités
              </a>
              <a
                href="#tarifs"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Tarifs
              </a>
              <Link
                to="/top-portfolios"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Top portfolios
              </Link>
              <a
                href="#faq"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </a>
              {user ? (
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    size="sm"
                    className="w-full rounded-full gap-2 font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-primary-foreground shadow-md"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    size="sm"
                    className="w-full rounded-full gap-2 font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-primary-foreground shadow-md"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    Créer un compte
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-amber-200/60 via-orange-100/40 to-transparent rounded-full blur-3xl -translate-x-1/4 -translate-y-1/4" />
          <div className="absolute top-20 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-orange-200/40 via-amber-100/30 to-transparent rounded-full blur-3xl translate-x-1/4" />
        </div>

        <div className="container mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-foreground text-background text-sm font-medium mb-8 animate-fade-in">
            Pensé à 100 % pour l’automatisation
          </div>

          {/* Main headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6 leading-tight animate-fade-in text-foreground" style={{ animationDelay: '0.1s' }}>
            Ton portfolio d’automatisation<br />
            <span className="relative inline-block">
              prêt en 5 minutes.
              {/* Wavy underline */}
              <svg
                className="absolute -bottom-2 left-0 w-full h-3 text-primary"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,6 Q10,0 20,6 T40,6 T60,6 T80,6 T100,6 T120,6 T140,6 T160,6 T180,6 T200,6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Ne passe plus des heures à créer ton portfolio alors que tu peux le
            créer en 5 minutes, sans écrire une seule ligne de code.
          </p>

          {/* CTA Button */}
          <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to={user ? "/dashboard" : "/auth"}>
              <Button size="lg" className="rounded-full gap-2 px-8 py-6 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all animate-pulse-glow">
                {user ? "Accéder au dashboard" : "Crée ton portfolio"}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-12 flex flex-col items-center gap-3 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="flex -space-x-3">
              {topProfiles.length > 0 ? (
                topProfiles.map((profile, index) => (
                  <Link
                    key={profile.id}
                    to={profile.username ? `/portfolio/${profile.username}` : '#'}
                    className="transition-transform hover:scale-110 hover:z-10"
                  >
                    <Avatar className="w-10 h-10 border-2 border-background shadow-md">
                      <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name || 'Expert automatisation'} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-xs font-medium">
                        {profile.full_name?.charAt(0) || <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                ))
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 border-2 border-background animate-pulse" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 border-2 border-background animate-pulse" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border-2 border-background animate-pulse" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-background animate-pulse" />
                </>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{totalUsers > 0 ? totalUsers : '...'}</span> expert{totalUsers !== 1 ? 's' : ''} en automatisation {totalUsers > 1 ? 'l\'utilisent' : 'l\'utilise'} déjà
            </p>
          </div>
        </div>
      </section>

      <FeaturesSection />

      <TopPortfoliosSection />

      <PricingSection />

      <FAQSection />

      <Footer />
    </div>
  );
}
