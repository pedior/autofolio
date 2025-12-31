import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const PricingSection = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    "Workflows illimités",
    "Intégrations illimitées",
    "Case studies illimités",
    "Personnalisation avancée du thème",
    "Badge Pro sur le profil",
    "Statistiques de visites détaillées",
    "SEO optimisé (Google)",
  ];

  const monthlyPrice = 1.99;
  const annualPrice = (monthlyPrice * 12 * 0.88).toFixed(0); // 12% de remise

  const handleSubscribe = async () => {
    // If not logged in, redirect to auth
    if (!user) {
      navigate('/auth');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-lygos-payment', {
        body: {
          plan: 'pro',
          billing_period: isAnnual ? 'annual' : 'monthly'
        }
      });

      if (error) {
        console.error('Payment error:', error);
        toast({
          title: "Erreur",
          description: "Impossible de créer le paiement. Réessayez.",
          variant: "destructive"
        });
        return;
      }

      if (data?.payment_url) {
        // Redirect to Lygos payment page
        window.location.href = data.payment_url;
      } else {
        toast({
          title: "Erreur",
          description: "Lien de paiement non disponible.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Erreur",
        description: "Une erreur inattendue s'est produite.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="tarifs" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Titre */}
        <h2 className="text-3xl font-bold text-center text-foreground mb-8">
          Tarif
        </h2>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <span className={`text-sm ${!isAnnual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
            Mensuel
          </span>
          <Switch
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
          />
          <span className={`text-sm ${isAnnual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
            Annuel
          </span>
          <span className="text-sm text-primary font-medium ml-2">
            12% de remise
          </span>
        </div>

        {/* Carte Pro */}
        <div className="bg-primary/10 rounded-2xl p-8 border border-primary/20">
          {/* Label */}
          <span className="text-primary font-semibold text-sm uppercase tracking-wide">
            Professionnel
          </span>

          {/* Prix */}
          <div className="mt-4 mb-2">
            <span className="text-5xl font-bold text-foreground">
              {isAnnual ? annualPrice : monthlyPrice}€
            </span>
            <span className="text-muted-foreground ml-2">
              / {isAnnual ? 'an' : 'mois'}
            </span>
          </div>

          {/* Remise annuelle */}
          {!isAnnual && (
            <p className="text-sm text-muted-foreground mb-6">
              <span className="font-semibold text-foreground">12 % de remise</span> avec l'abonnement annuel
            </p>
          )}
          {isAnnual && (
            <p className="text-sm text-primary font-medium mb-6">
              12 % de remise appliquée
            </p>
          )}

          {/* CTA */}
          <Button
            className="w-full h-12 text-base font-medium mb-8"
            onClick={handleSubscribe}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Chargement...
              </>
            ) : (
              user ? 'Obtiens ton portfolio Pro' : 'Connexion pour souscrire'
            )}
          </Button>

          {/* Description */}
          <p className="text-foreground font-medium mb-6">
            Profite de toutes ces fonctionnalités.
          </p>

          {/* Features list */}
          <ul className="space-y-3">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-3">
                <Check className="h-5 w-5 text-primary flex-shrink-0" />
                <span className="text-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
