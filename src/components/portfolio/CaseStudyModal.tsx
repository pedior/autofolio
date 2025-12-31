import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
  Target,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  Clock,
  Users,
  Quote,
  Briefcase
} from 'lucide-react';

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
  metrics?: Record<string, string> | null;
  category?: string | null;
  complexity?: string | null;
  time_saved?: string | null;
  target_audience?: string | null;
}

interface CaseStudyModalProps {
  caseStudy: CaseStudy | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CaseStudyModal({ caseStudy, isOpen, onClose }: CaseStudyModalProps) {
  if (!caseStudy) return null;

  const complexityColors = {
    simple: 'bg-green-500/10 text-green-600 border-green-500/30',
    moyen: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30',
    complexe: 'bg-red-500/10 text-red-600 border-red-500/30',
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            {caseStudy.category && (
              <Badge variant="secondary">{caseStudy.category}</Badge>
            )}
            {caseStudy.complexity && (
              <Badge
                variant="outline"
                className={complexityColors[caseStudy.complexity as keyof typeof complexityColors] || ''}
              >
                {caseStudy.complexity}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-2xl font-display">{caseStudy.title}</DialogTitle>
          {caseStudy.client_name && (
            <p className="text-muted-foreground flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Client : {caseStudy.client_name}
            </p>
          )}
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Image */}
          {caseStudy.image_url && (
            <div className="rounded-xl overflow-hidden border border-border">
              <img
                src={caseStudy.image_url}
                alt={caseStudy.title}
                className="w-full h-48 object-cover"
              />
            </div>
          )}

          {/* Problem */}
          {caseStudy.problem && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-destructive">
                <Target className="w-5 h-5" />
                <h3 className="font-semibold">Le Problème</h3>
              </div>
              <p className="text-muted-foreground pl-7">{caseStudy.problem}</p>
            </div>
          )}

          {/* Solution */}
          {caseStudy.solution && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Lightbulb className="w-5 h-5" />
                <h3 className="font-semibold">La Solution</h3>
              </div>
              <p className="text-muted-foreground pl-7">{caseStudy.solution}</p>
            </div>
          )}

          {/* Description */}
          {!caseStudy.problem && !caseStudy.solution && caseStudy.description && (
            <p className="text-muted-foreground">{caseStudy.description}</p>
          )}

          {/* Benefits */}
          {caseStudy.benefits && caseStudy.benefits.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-semibold">Bénéfices</h3>
              </div>
              <ul className="space-y-2 pl-7">
                {caseStudy.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            {caseStudy.results && (
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Résultats</span>
                </div>
                <p className="font-semibold text-primary">{caseStudy.results}</p>
              </div>
            )}
            {caseStudy.time_saved && (
              <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-accent-foreground" />
                  <span className="text-xs text-muted-foreground">Temps économisé</span>
                </div>
                <p className="font-semibold">{caseStudy.time_saved}</p>
              </div>
            )}
            {caseStudy.target_audience && (
              <div className="p-4 rounded-xl bg-secondary border border-border col-span-2">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Audience cible</span>
                </div>
                <p className="font-semibold">{caseStudy.target_audience}</p>
              </div>
            )}
          </div>

          {/* Custom Metrics */}
          {caseStudy.metrics && Object.keys(caseStudy.metrics).length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(caseStudy.metrics).map(([key, value]) => (
                <div key={key} className="p-3 rounded-lg bg-muted text-center">
                  <p className="text-2xl font-bold text-primary">{value}</p>
                  <p className="text-xs text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          )}

          {/* Testimonial */}
          {caseStudy.client_testimonial && (
            <blockquote className="relative p-6 rounded-xl bg-secondary/50 border border-border">
              <Quote className="w-8 h-8 absolute top-4 left-4 text-primary/20" />
              <p className="italic text-muted-foreground relative z-10 pl-8">
                "{caseStudy.client_testimonial}"
              </p>
              {caseStudy.client_name && (
                <footer className="mt-4 pl-8">
                  <span className="font-semibold">— {caseStudy.client_name}</span>
                </footer>
              )}
            </blockquote>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
