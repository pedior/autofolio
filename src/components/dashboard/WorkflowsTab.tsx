
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Workflow, Link as LinkIcon, Image, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';

interface WorkflowItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  n8n_url: string | null;
}

interface WorkflowsTabProps {
  userId: string;
}

export function WorkflowsTab({ userId }: WorkflowsTabProps) {
  const { isPro } = useSubscription();
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<WorkflowItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    n8n_url: '',
    image_url: '',
  });

  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchWorkflows();
  }, [userId]);
  const fetchWorkflows = async () => {
    const { data } = await supabase
      .from('workflows')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (data) setWorkflows(data as unknown as WorkflowItem[]);
  };

  const uploadScreenshot = async (): Promise<string | null> => {
    if (!screenshotFile) return formData.image_url || null; // If no new file, keep existing image_url

    setIsUploading(true);
    const fileExt = screenshotFile.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from('workflow-screenshots')
      .upload(fileName, screenshotFile);

    setIsUploading(false);

    if (error) {
      toast.error("Erreur lors de l'upload de l'image");
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('workflow-screenshots')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("L'image ne doit pas dépasser 5 Mo");
        return;
      }
      setScreenshotFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const imageUrl = await uploadScreenshot();

    const payload = {
      title: formData.title,
      description: formData.description || null,
      category: formData.category || null,
      n8n_url: formData.n8n_url || null,
      image_url: imageUrl,
    };

    if (editingWorkflow) {
      const { error } = await supabase
        .from('workflows')
        .update(payload)
        .eq('id', editingWorkflow.id);

      if (error) {
        toast.error('Mise à jour impossible');
      } else {
        toast.success('Workflow mis à jour');
        fetchWorkflows();
        setIsOpen(false);
      }
    } else {
      const { error } = await supabase
        .from('workflows')
        .insert({
          user_id: userId,
          ...payload
        });

      if (error) {
        toast.error('Création impossible');
      } else {
        toast.success('Workflow ajouté');
        fetchWorkflows();
        setIsOpen(false);
      }
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('workflows').delete().eq('id', id);
    if (error) {
      toast.error('Suppression impossible');
    } else {
      toast.success('Workflow supprimé');
      fetchWorkflows();
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', category: '', n8n_url: '', image_url: '' });
    setEditingWorkflow(null);
    setScreenshotFile(null);
    setScreenshotPreview(null);
  };

  const openEdit = (workflow: WorkflowItem) => {
    setEditingWorkflow(workflow);
    setFormData({
      title: workflow.title,
      description: workflow.description || '',
      category: workflow.category || '',
      n8n_url: workflow.n8n_url || '',
      image_url: workflow.image_url || '',
    });
    setScreenshotPreview(workflow.image_url || null);
    setIsOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold">Mes Workflows</h2>
          <p className="text-muted-foreground">Présentez vos automatisations avec des captures d'écran</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 gradient-primary shadow-lg"
              onClick={(e) => {
                if (!isPro && workflows.length >= 3) {
                  e.preventDefault();
                  toast.error("Limite atteinte (3 workflows)", {
                    description: "Passez Pro pour en ajouter plus."
                  });
                }
              }}
            >
              <Plus className="w-4 h-4" />
              Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingWorkflow ? 'Modifier le workflow' : 'Nouveau workflow'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titre *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="ex: Automatisation Lead Gen"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Catégorie</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="ex: Marketing, CRM..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="n8n_url">Lien n8n Public (Optionnel)</Label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="n8n_url"
                    className="pl-9"
                    value={formData.n8n_url}
                    onChange={(e) => setFormData({ ...formData, n8n_url: e.target.value })}
                    placeholder="https://n8n.io/workflows/..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Capture d'écran du workflow</Label>
                <div
                  className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {screenshotPreview ? (
                    <div className="relative">
                      <img
                        src={screenshotPreview}
                        alt="Preview"
                        className="w-full h-40 object-cover rounded-md"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6"
                        onClick={(e) => { e.stopPropagation(); removeScreenshot(); }}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <Image className="w-8 h-8 text-muted-foreground/50" />
                      <span className="text-sm text-muted-foreground">Cliquez pour importer une image (PNG, JPG)</span>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Expliquez la valeur ajoutée de ce workflow..."
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isUploading}>
                  {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingWorkflow ? "Enregistrer" : "Créer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

      </div>

      {workflows.length === 0 ? (
        <div className="bg-card border border-dashed border-border/50 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Workflow className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Aucun workflow</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Partagez vos meilleures automatisations avec votre audience
          </p>
          <Button onClick={() => setIsOpen(true)} className="gap-2 gradient-primary shadow-lg">
            <Plus className="w-4 h-4" />
            Ajouter mon premier workflow
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="group bg-card rounded-2xl border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col"
            >
              <div
                className="aspect-video bg-muted relative overflow-hidden"
              >
                {workflow.image_url ? (
                  <img
                    src={workflow.image_url}
                    alt={workflow.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
                    <Workflow className="w-12 h-12 text-primary/20" />
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
                      {workflow.title}
                    </h3>
                    {workflow.category && (
                      <span className="inline-block mt-2 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
                        {workflow.category}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEdit(workflow)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(workflow.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {workflow.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                    {workflow.description}
                  </p>
                )}

                {workflow.n8n_url && (
                  <a
                    href={workflow.n8n_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-auto text-xs flex items-center gap-1 text-primary hover:underline"
                  >
                    <LinkIcon className="w-3 h-3" />
                    Voir le workflow
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
