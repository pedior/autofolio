import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { XCircle, ArrowLeft, RefreshCcw } from 'lucide-react';

export default function PaymentFailure() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto">
          <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Paiement échoué
          </h1>
          <p className="text-lg text-muted-foreground">
            Le paiement n'a pas pu être traité
          </p>
        </div>

        <div className="bg-muted/50 rounded-xl p-6 text-left space-y-3">
          <h2 className="font-semibold text-foreground">
            Que s'est-il passé ?
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Le paiement a été annulé ou a expiré</li>
            <li>• Solde insuffisant sur votre compte</li>
            <li>• Problème technique temporaire</li>
          </ul>
        </div>

        <div className="space-y-3">
          <Link to="/#pricing" className="block">
            <Button size="lg" className="w-full gap-2">
              <RefreshCcw className="w-4 h-4" />
              Réessayer le paiement
            </Button>
          </Link>
          
          <Link to="/dashboard" className="block">
            <Button variant="outline" size="lg" className="w-full gap-2">
              <ArrowLeft className="w-4 h-4" />
              Retour au Dashboard
            </Button>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground">
          Besoin d'aide ? Contactez-nous à{' '}
          <a href="mailto:support@autofolio.app" className="text-primary hover:underline">
            support@autofolio.app
          </a>
        </p>
      </div>
    </div>
  );
}
