import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "@/components/Logo";

export default function Terms() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="hover:opacity-90 transition-opacity">
                        <Logo />
                    </Link>
                    <Link to="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        Retour à l'accueil
                    </Link>
                </div>
            </header>

            <main className="container mx-auto px-4 py-32 max-w-3xl">
                <h1 className="text-3xl font-display font-bold mb-8">Conditions Générales d'Utilisation</h1>

                <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none space-y-8">
                    <section>
                        <h2 className="text-xl font-semibold mb-4">1. Introduction</h2>
                        <p className="text-muted-foreground">
                            Bienvenue sur Autofolio. En utilisant notre service de création de portfolio automatisé, vous acceptez les présentes conditions d'utilisation.
                            Veuillez les lire attentivement.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">2. Description du Service</h2>
                        <p className="text-muted-foreground">
                            Autofolio permet aux experts en automatisation n8n de créer, héberger et personnaliser un portfolio professionnel
                            à partir des données qu'ils fournissent. Le service inclut des fonctionnalités gratuites et une offre Pro payante.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">3. Compte Utilisateur</h2>
                        <p className="text-muted-foreground">
                            Pour utiliser le service, vous devez créer un compte. Vous êtes responsable de la confidentialité de vos identifiants
                            et de toutes les activités effectuées sous votre compte. Vous vous engagez à fournir des informations exactes et à jour.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">4. Propriété Intellectuelle</h2>
                        <p className="text-muted-foreground">
                            Le contenu que vous publiez sur votre portfolio (images, textes, workflows) reste votre propriété.
                            Cependant, en utilisant le service, vous nous accordez une licence pour héberger et afficher ce contenu dans le cadre du service.
                            La structure, le design et le code d'Autofolio sont la propriété exclusive d'Autofolio.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">5. Abonnements et Paiements</h2>
                        <p className="text-muted-foreground">
                            Certaines fonctionnalités nécessitent un abonnement payant ("Pro"). Les paiements sont sécurisés et gérés par nos partenaires.
                            Les abonnements sont renouvelés automatiquement sauf résiliation de votre part avant la date de renouvellement.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">6. Limitation de Responsabilité</h2>
                        <p className="text-muted-foreground">
                            Autofolio ne saurait être tenu responsable des interruptions de service, pertes de données ou dommages indirects
                            liés à l'utilisation ou à l'impossibilité d'utiliser le service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">7. Modification des Conditions</h2>
                        <p className="text-muted-foreground">
                            Nous nous réservons le droit de modifier ces conditions à tout moment. Les utilisateurs seront informés des changements significatifs.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-4">8. Contact</h2>
                        <p className="text-muted-foreground">
                            Pour toute question concernant ces conditions, veuillez nous contacter à l'adresse suivante : contact@autofolio.io.
                        </p>
                    </section>
                </div>
            </main>

            <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
                <div className="container mx-auto px-4">
                    <p>© {new Date().getFullYear()} Autofolio. Tous droits réservés.</p>
                </div>
            </footer>
        </div>
    );
}
