import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Workflow, Tag } from 'lucide-react';

interface WorkflowItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
}

interface WorkflowModalProps {
  workflow: WorkflowItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WorkflowModal({ workflow, isOpen, onClose }: WorkflowModalProps) {
  if (!workflow) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Workflow className="w-5 h-5 text-primary" />
            {workflow.category && (
              <Badge variant="secondary" className="gap-1">
                <Tag className="w-3 h-3" />
                {workflow.category}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-2xl font-display">{workflow.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Image */}
          {workflow.image_url && (
            <div className="rounded-xl overflow-hidden border border-border bg-secondary/50">
              <img 
                src={workflow.image_url} 
                alt={`Capture du workflow ${workflow.title}`}
                className="w-full max-h-96 object-contain"
                loading="lazy"
              />
            </div>
          )}

          {/* Description */}
          {workflow.description ? (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <span className="w-1 h-5 bg-primary rounded-full" />
                Description
              </h3>
              <p className="text-muted-foreground leading-relaxed pl-4">
                {workflow.description}
              </p>
            </div>
          ) : (
            <div className="text-center py-8">
              <Workflow className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground">
                Aucune description disponible pour ce workflow
              </p>
            </div>
          )}

          {/* Additional Info */}
          <div className="bg-secondary/30 rounded-xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Workflow d'automatisation</span> créé pour optimiser les processus métier.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}