import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, User } from 'lucide-react';

interface PortfolioPreview {
  user_id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  workflow_count: number;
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

const TopPortfoliosSection = () => {
  const [portfolios, setPortfolios] = useState<PortfolioPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopPortfolios();
  }, []);

  const fetchTopPortfolios = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, username, full_name, avatar_url')
      .not('username', 'is', null);

    if (!profiles) {
      setLoading(false);
      return;
    }

    const portfoliosWithCounts = await Promise.all(
      profiles.map(async (profile) => {
        const { count } = await supabase
          .from('workflows')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', profile.user_id)
          .eq('is_public', true);

        return {
          ...profile,
          workflow_count: count || 0,
        };
      })
    );

    const sorted = portfoliosWithCounts
      .filter(p => p.workflow_count > 0)
      .sort((a, b) => b.workflow_count - a.workflow_count)
      .slice(0, 12);

    setPortfolios(sorted);
    setLoading(false);
  };

  const getCardColor = (index: number) => {
    return cardColors[index % cardColors.length];
  };

  if (loading) {
    return (
      <section id="portfolios" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </section>
    );
  }

  if (portfolios.length === 0) {
    return null;
  }

  return (
    <section id="portfolios" className="py-20 px-4 bg-secondary/20">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 text-foreground">
            Les <span className="text-primary">top portfolios</span> sont déjà sous les projecteurs ✨
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Et toi, t'attends quoi pour briller ?
          </p>
          <Link to="/auth">
            <Button size="lg" className="rounded-full gap-2 px-8">
              Crée ton portfolio
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
          {portfolios.map((portfolio, index) => (
            <Link
              key={portfolio.user_id}
              to={`/portfolio/${portfolio.username}`}
              className={`${getCardColor(index)} rounded-xl p-3 md:p-4 flex items-center gap-3 hover:scale-[1.02] hover:shadow-md transition-all duration-200 border border-border/50`}
            >
              <Avatar className="w-10 h-10 md:w-12 md:h-12 border-2 border-background shadow-sm">
                <AvatarImage src={portfolio.avatar_url || undefined} />
                <AvatarFallback className="text-sm">
                  {portfolio.full_name?.charAt(0) || <User className="w-5 h-5" />}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm md:text-base truncate text-foreground">
                  {portfolio.full_name || portfolio.username}
                </p>
                <span className="inline-block text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                  {portfolio.workflow_count} workflow{portfolio.workflow_count > 1 ? 's' : ''}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link to="/top-portfolios">
            <Button variant="outline" className="rounded-full gap-2">
              Voir tous les portfolios
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TopPortfoliosSection;
