import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import {
  Crown,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader2,
  Sparkles,
  RefreshCcw
} from 'lucide-react';
import { format, differenceInDays, isPast } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Subscription {
  id: string;
  user_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | null;
  plan: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
}

interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
  plan: string;
  billing_period: string;
  status: string;
  created_at: string;
  paid_at: string | null;
}

export function SubscriptionTab() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [renewing, setRenewing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSubscription();
      fetchPaymentHistory();
    }
  }, [user]);

  const fetchSubscription = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!error && data) {
      setSubscription(data);
    }
    setLoading(false);
  };

  const fetchPaymentHistory = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('payment_orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) {
      setPaymentHistory(data);
    }
  };

  const handleRenew = async (billingPeriod: 'monthly' | 'annual') => {
    setRenewing(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-lygos-payment', {
        body: { plan: 'pro', billing_period: billingPeriod }
      });

      if (error) {
        toast({
          title: "Erreur",
          description: "Impossible de créer le paiement.",
          variant: "destructive"
        });
        return;
      }

      if (data?.payment_url) {
        window.location.href = data.payment_url;
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite.",
        variant: "destructive"
      });
    } finally {
      setRenewing(false);
    }
  };

  const getStatusBadge = () => {
    if (!subscription) return null;

    switch (subscription.status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 gap-1">
            <CheckCircle className="w-3 h-3" />
            Actif
          </Badge>
        );
      case 'trialing':
        return (
          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 gap-1">
            <Clock className="w-3 h-3" />
            Essai gratuit
          </Badge>
        );
      case 'past_due':
        return (
          <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 gap-1">
            <AlertTriangle className="w-3 h-3" />
            Paiement en retard
          </Badge>
        );
      case 'canceled':
        return (
          <Badge className="bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 gap-1">
            Annulé
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="w-3 h-3" />
            Gratuit
          </Badge>
        );
    }
  };

  const getDaysRemaining = () => {
    if (!subscription?.current_period_end) return null;
    const endDate = new Date(subscription.current_period_end);
    if (isPast(endDate)) return 0;
    return differenceInDays(endDate, new Date());
  };

  const isPro = subscription?.plan === 'pro' && subscription?.status === 'active';
  const daysRemaining = getDaysRemaining();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Plan */}
      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isPro ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-muted'}`}>
                <Crown className={`w-6 h-6 ${isPro ? 'text-white' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {isPro ? 'Plan Pro' : 'Plan Gratuit'}
                  {getStatusBadge()}
                </CardTitle>
                <CardDescription>
                  {isPro ? 'Vous bénéficiez de toutes les fonctionnalités Pro' : 'Passez à Pro pour débloquer toutes les fonctionnalités'}
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPro && subscription?.current_period_end && (
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-xl">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">
                  Valide jusqu'au {format(new Date(subscription.current_period_end), 'dd MMMM yyyy', { locale: fr })}
                </p>
                {daysRemaining !== null && daysRemaining > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {daysRemaining} jour{daysRemaining > 1 ? 's' : ''} restant{daysRemaining > 1 ? 's' : ''}
                  </p>
                )}
                {daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
                  <p className="text-sm text-amber-600 dark:text-amber-400 font-medium mt-1">
                    ⚠️ Votre abonnement expire bientôt
                  </p>
                )}
              </div>
            </div>
          )}

          {!isPro && (
            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <div>
                      <span className="text-3xl font-bold">1,99€</span>
                      <span className="text-muted-foreground">/mois</span>
                    </div>
                    <Button
                      onClick={() => handleRenew('monthly')}
                      disabled={renewing}
                      className="w-full"
                    >
                      {renewing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      Mensuel
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-500/30 bg-amber-500/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-amber-500 text-white text-xs px-3 py-1 rounded-bl-lg font-medium">
                  -12%
                </div>
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <div>
                      <span className="text-3xl font-bold">21€</span>
                      <span className="text-muted-foreground">/an</span>
                    </div>
                    <Button
                      onClick={() => handleRenew('annual')}
                      disabled={renewing}
                      className="w-full bg-amber-500 hover:bg-amber-600"
                    >
                      {renewing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Crown className="w-4 h-4 mr-2" />}
                      Annuel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {isPro && daysRemaining !== null && daysRemaining <= 30 && (
            <div className="flex gap-3">
              <Button
                onClick={() => handleRenew('monthly')}
                disabled={renewing}
                variant="outline"
                className="flex-1"
              >
                {renewing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
                Renouveler (1 mois)
              </Button>
              <Button
                onClick={() => handleRenew('annual')}
                disabled={renewing}
                className="flex-1"
              >
                {renewing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Crown className="w-4 h-4 mr-2" />}
                Renouveler (1 an - 12%)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features */}
      {isPro && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Vos avantages Pro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                'Workflows illimités',
                'Badge Pro sur le profil',
                'Statistiques détaillées',
                'SEO optimisé',
                'Intégrations illimitées',
                'Case studies illimités',
                'Personnalisation avancée',
                'Support prioritaire'
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PHistory */}
      {paymentHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              Historique des paiements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentHistory.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${payment.status === 'completed'
                        ? 'bg-green-100 dark:bg-green-900/30'
                        : payment.status === 'failed'
                          ? 'bg-red-100 dark:bg-red-900/30'
                          : 'bg-amber-100 dark:bg-amber-900/30'
                      }`}>
                      {payment.status === 'completed' ? (
                        <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : payment.status === 'failed' ? (
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        Plan {payment.plan} - {payment.billing_period === 'monthly' ? 'Mensuel' : 'Annuel'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(payment.created_at), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {payment.amount.toLocaleString()} {payment.currency}
                    </p>
                    <Badge variant={payment.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                      {payment.status === 'completed' ? 'Payé' : payment.status === 'failed' ? 'Échoué' : 'En attente'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
