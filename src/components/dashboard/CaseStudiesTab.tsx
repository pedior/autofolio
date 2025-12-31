import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Briefcase, Quote, Loader2, Image, X, Target, Lightbulb, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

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
  category?: string | null;
  complexity?: string | null;
  time_saved?: string | null;
  target_audience?: string | null;
}

interface CaseStudiesTabProps {
  userId: string;
}

import { useSubscription } from '@/hooks/useSubscription';

export function CaseStudiesTab({ userId }: CaseStudiesTabProps) {
  const { isPro } = useSubscription();
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<CaseStudy | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client_name: '',
    client_testimonial: '',
    results: '',
    image_url: '',
    problem: '',
    solution: '',
    benefits: [] as string[],
    category: '',
    complexity: '',
    time_saved: '',
    target_audience: '',
  });

  useEffect(() => {
    fetchCaseStudies();
  }, [userId]);

  const fetchCaseStudies = async () => {
    const { data } = await supabase
      .from('case_studies')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (data) setCaseStudies(data as CaseStudy[]);
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.image_url || null;

    setIsUploading(true);
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from('case-study-images')
      .upload(fileName, imageFile);

    setIsUploading(false);

    if (error) {
      toast.error("Erreur lors de l'upload de l'image");
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('case-study-images')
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
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData({ ...formData, image_url: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const imageUrl = await uploadImage();

    const caseStudyData = {
      title: formData.title,
      description: formData.description || null,
      client_name: formData.client_name || null,
      client_testimonial: formData.client_testimonial || null,
      results: formData.results || null,
      image_url: imageUrl,
      problem: formData.problem || null,
      solution: formData.solution || null,
      benefits: formData.benefits.length > 0 ? formData.benefits : null,
      category: formData.category || null,
      complexity: formData.complexity || null,
      time_saved: formData.time_saved || null,
      target_audience: formData.target_audience || null,
    };

    if (editingCase) {
      const { error } = await supabase
        .from('case_studies')
        .update(caseStudyData)
        .eq('id', editingCase.id);

      if (error) {
        toast.error('Mise à jour impossible');
      } else {
        toast.success('Cas client mis à jour');
        fetchCaseStudies();
        setIsOpen(false);
      }
    } else {
      const { error } = await supabase
        .from('case_studies')
        .insert({
          user_id: userId,
          ...caseStudyData,
        });

      if (error) {
        toast.error('Création impossible');
      } else {
        toast.success('Cas client ajouté');
        fetchCaseStudies();
        setIsOpen(false);
      }
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('case_studies').delete().eq('id', id);

    if (error) {
      toast.error('Suppression impossible');
    } else {
      toast.success('Cas client supprimé');
      fetchCaseStudies();
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      client_name: '',
      client_testimonial: '',
      results: '',
      image_url: '',
      problem: '',
      solution: '',
      benefits: [],
      category: '',
      complexity: '',
      time_saved: '',
      target_audience: '',
    });
    setEditingCase(null);
    setImageFile(null);
    setImagePreview(null);
  };

  const openEdit = (caseStudy: CaseStudy) => {
    setEditingCase(caseStudy);
    setFormData({
      title: caseStudy.title,
      description: caseStudy.description || '',
      client_name: caseStudy.client_name || '',
      client_testimonial: caseStudy.client_testimonial || '',
      results: caseStudy.results || '',
      image_url: caseStudy.image_url || '',
      problem: caseStudy.problem || '',
      solution: caseStudy.solution || '',
      benefits: caseStudy.benefits || [],
      category: caseStudy.category || '',
      complexity: caseStudy.complexity || '',
      time_saved: caseStudy.time_saved || '',
      target_audience: caseStudy.target_audience || '',
    });
    setImagePreview(caseStudy.image_url || null);
    setIsOpen(true);
  };

  const addBenefit = () => {
    setFormData({ ...formData, benefits: [...formData.benefits, ''] });
  };

  const updateBenefit = (index: number, value: string) => {
    const newBenefits = [...formData.benefits];
    newBenefits[index] = value;
    setFormData({ ...formData, benefits: newBenefits });
  };

  const removeBenefit = (index: number) => {
    setFormData({ ...formData, benefits: formData.benefits.filter((_, i) => i !== index) });
  };

  const complexityColors = {
    simple: 'bg-green-500/10 text-green-600 border-green-500/30',
    moyen: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30',
    complexe: 'bg-red-500/10 text-red-600 border-red-500/30',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold">Cas Clients</h2>
          <p className="text-muted-foreground">Vos succès et témoignages clients</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="gap-2 gradient-primary shadow-lg"
              onClick={(e) => {
                if (!isPro && caseStudies.length >= 3) {
                  e.preventDefault();
                  toast.error("Limite atteinte (3 cas clients)", {
                    description: "Passez Pro pour ajouter plus de cas clients.",
                    action: {
                      label: "Upgrade",
                      onClick: () => window.location.href = '/dashboard?tab=subscription'
                    }
                  });
                }
              }}
            >
              <Plus className="w-4 h-4" />
              Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCase ? 'Modifier le cas client' : 'Nouveau cas client'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre du projet *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="ex: Automatisation CRM pour..."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client_name">Nom du client</Label>
                  <Input
                    id="client_name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="Entreprise XYZ"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Catégorie</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="ex: CRM, Marketing, E-commerce"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="complexity">Complexité</Label>
                  <select
                    id="complexity"
                    value={formData.complexity}
                    onChange={(e) => setFormData({ ...formData, complexity: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Sélectionner</option>
                    <option value="simple">Simple</option>
                    <option value="moyen">Moyen</option>
                    <option value="complexe">Complexe</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description courte</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Résumé de l'étude de cas..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="problem" className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-destructive" />
                    Le Problème
                  </Label>
                  <Textarea
                    id="problem"
                    value={formData.problem}
                    onChange={(e) => setFormData({ ...formData, problem: e.target.value })}
                    rows={2}
                    placeholder="Problème initial..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="solution" className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-primary" />
                    La Solution
                  </Label>
                  <Textarea
                    id="solution"
                    value={formData.solution}
                    onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                    rows={2}
                    placeholder="Solution apportée..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center justify-between">
                  <span>Bénéfices clés</span>
                  <Button type="button" variant="ghost" size="sm" onClick={addBenefit}>
                    <Plus className="w-4 h-4 mr-1" /> Ajouter
                  </Button>
                </Label>
                {formData.benefits.map((benefit, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={benefit}
                      onChange={(e) => updateBenefit(index, e.target.value)}
                      placeholder={`Bénéfice ${index + 1}`}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeBenefit(index)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {formData.benefits.length === 0 && (
                  <p className="text-xs text-muted-foreground italic">Ajoutez des points clés (ex: Gain de temps, Réduction des coûts)</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="results" className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    Résultat Principal
                  </Label>
                  <Input
                    id="results"
                    value={formData.results}
                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                    placeholder="ex: +50% de productivité"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time_saved">Temps économisé</Label>
                  <Input
                    id="time_saved"
                    value={formData.time_saved}
                    onChange={(e) => setFormData({ ...formData, time_saved: e.target.value })}
                    placeholder="ex: 10h/semaine"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="testimonial">Témoignage client (Optionnel)</Label>
                <Textarea
                  id="testimonial"
                  value={formData.client_testimonial}
                  onChange={(e) => setFormData({ ...formData, client_testimonial: e.target.value })}
                  rows={2}
                  placeholder="Ce que dit votre client..."
                />
              </div>

              <div className="space-y-2">
                <Label>Image du cas client</Label>
                <div
                  className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Aperçu"
                        className="w-full h-48 object-cover rounded-lg border border-border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={(e) => { e.stopPropagation(); removeImage(); }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-6">
                      <Image className="h-8 w-8 text-muted-foreground/50" />
                      <span className="text-sm text-muted-foreground">Cliquez pour importer une image</span>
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

              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isUploading}>
                  {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingCase ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {caseStudies.length === 0 ? (
        <div className="bg-card border border-dashed border-border/50 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Briefcase className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Aucun cas client</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Ajoutez vos succès pour convaincre de futurs clients
          </p>
          <Button
            onClick={(e) => {
              if (!isPro && caseStudies.length >= 3) {
                e.preventDefault();
                toast.error("Limite atteinte (3 cas clients)", {
                  description: "Passez Pro pour ajouter plus de cas clients.",
                });
              } else {
                setIsOpen(true);
              }
            }}
            className="gap-2 gradient-primary shadow-lg"
          >
            <Plus className="w-4 h-4" />
            Ajouter mon premier cas client
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {caseStudies.map((caseStudy) => (
            <Card key={caseStudy.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-border/50 flex flex-col">
              <div className="aspect-video bg-muted relative overflow-hidden">
                {caseStudy.image_url ? (
                  <img
                    src={caseStudy.image_url}
                    alt={caseStudy.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
                    <Briefcase className="w-12 h-12 text-primary/20" />
                  </div>
                )}
              </div>
              <CardContent className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {caseStudy.category && (
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5 h-5">{caseStudy.category}</Badge>
                      )}
                      {caseStudy.complexity && (
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-2 py-0.5 h-5 ${complexityColors[caseStudy.complexity as keyof typeof complexityColors] || ''}`}
                        >
                          {caseStudy.complexity}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-base font-bold line-clamp-1 group-hover:text-primary transition-colors">{caseStudy.title}</h3>
                    {caseStudy.client_name && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Client : {caseStudy.client_name}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-0.5">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(caseStudy)}>
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(caseStudy.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3 flex-1">
                  {caseStudy.problem && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      <span className="font-medium text-foreground mr-1">Problème:</span>
                      {caseStudy.problem}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 mt-auto pt-2">
                    {caseStudy.results && (
                      <div className="bg-green-500/10 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3" /> {caseStudy.results}
                      </div>
                    )}
                    {caseStudy.time_saved && (
                      <div className="bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-md text-xs font-semibold">
                        ⏱️ {caseStudy.time_saved}
                      </div>
                    )}
                  </div>
                </div>

              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
