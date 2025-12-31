import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
const faqs = [{
  question: "Puis-je personnaliser l'URL de mon portfolio ?",
  answer: "Oui, avec un compte Pro, tu peux personnaliser l'URL de ton portfolio pour avoir une adresse unique et professionnelle comme autofolion8n.netlify.app/portfolio/ton-nom."
}, {
  question: "Mon portfolio sera-t-il visible sur Google ?",
  answer: "Oui, tous les portfolios sont optimisés pour le SEO et seront indexés par Google. Cela te permet d'être trouvé facilement par les recruteurs et clients potentiels."
}, {
  question: "Dois-je savoir coder pour créer mon portfolio ?",
  answer: "Non, absolument pas ! Autofolio est conçu pour être simple et intuitif. Tu n'as qu'à remplir tes informations et choisir ton thème préféré."
}, {
  question: "Mon portfolio sera-t-il adapté aux mobiles ?",
  answer: "Oui, tous les portfolios sont 100% responsive et s'adaptent parfaitement à tous les écrans : ordinateurs, tablettes et smartphones."
}, {
  question: "Comment puis-je mettre à jour mon portfolio ?",
  answer: "Tu peux modifier ton portfolio à tout moment depuis ton tableau de bord. Les modifications sont instantanées et visibles immédiatement."
}];
export default function FAQSection() {
  return <section id="faq" className="py-20 px-4 bg-muted/30">
    <div className="container mx-auto max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left side - Title */}
        <div className="lg:sticky lg:top-24">
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
            Questions{' '}
            <span className="text-primary">fréquemment posées</span>
          </h2>
          <p className="text-muted-foreground">
            Des questions ? Tu peux me joindre sur{' '}
            <a target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" href="https://www.linkedin.com/in/didier-katakenon-b1abbb277">
              linkedin
            </a>
            .
          </p>
        </div>

        {/* Right side - Accordion */}
        <div>
          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, index) => <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-lg px-4 bg-background data-[state=open]:border-primary transition-colors">
              <AccordionTrigger className="text-left font-medium hover:no-underline py-4">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-4">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>)}
          </Accordion>
        </div>
      </div>
    </div>
  </section>;
}