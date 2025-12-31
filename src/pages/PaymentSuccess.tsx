import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!orderId) {
        setVerifying(false);
        return;
      }

      try {
        const { data: payment, error } = await supabase
          .from('payment_orders')
          .select('status')
          .eq('id', orderId)
          .single();

        if (!error && payment) {
          if (payment.status === 'pending') {
            await new Promise(resolve => setTimeout(resolve, 3000));
            const { data: paymentRetry } = await supabase
              .from('payment_orders')
              .select('status')
              .eq('id', orderId)
              .single();
            setVerified(paymentRetry?.status === 'completed');
          } else {
            setVerified(payment.status === 'completed');
          }
        }
      } catch (error) {
        console.error('Error verifying payment:', error);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [orderId]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {verifying ? (
          <div className="space-y-4">
            <Loader2 className="w-16 h-16 text-primary mx-auto animate-spin" />
            <h1 className="text-2xl font-bold text-foreground">
              Vérification du paiement...
            </h1>
            <p className="text-muted-foreground">
              Nous confirmons votre paiement, merci de patienter.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">
                Paiement réussi ! 🎉
              </h1>
              <p className="text-lg text-muted-foreground">
                Bienvenue parmi les membres Pro d'Autofolio
              </p>
            </div>

            <div className="bg-primary/10 rounded-xl p-6 text-left space-y-3">
              <h2 className="font-semibold text-foreground">
                Votre compte Pro inclut :
              </h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  Workflows illimités
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  Badge Pro sur votre profil
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  Statistiques détaillées
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  SEO optimisé
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <Link to="/dashboard" className="block">
                <Button size="lg" className="w-full gap-2">
                  Accéder à mon Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <Link to="/" className="block">
                <Button variant="outline" size="lg" className="w-full">
                  Retour à l'accueil
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
