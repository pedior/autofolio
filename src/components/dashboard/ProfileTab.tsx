import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Globe, Linkedin, Github, FileText, Upload, Plus, Trash2, Save, Sparkles, Loader2, Camera, FileUp, Link as LinkIcon, MessageCircle, Calendar } from 'lucide-react';
import SocialShareButtons from '@/components/portfolio/SocialShareButtons';
import { useSubscription } from '@/hooks/useSubscription';

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  website_url?: string | null;
  linkedin_url?: string | null;
  twitter_url?: string | null;
  github_url?: string | null;
  n8n_cloud_url?: string | null;
  cv_url?: string | null;
  email?: string | null;
  whatsapp_url?: string | null;
  calendly_url?: string | null;

}

interface ProfileTabProps {
  profile: Profile | null;
  onUpdate: () => void;
}

export function ProfileTab({ profile, onUpdate }: ProfileTabProps) {
  const { user } = useAuth();
  const { isPro } = useSubscription();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingCV, setIsUploadingCV] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    bio: '',
    avatar_url: '',
    website_url: '',
    linkedin_url: '',
    twitter_url: '',
    github_url: '',
    n8n_cloud_url: '',
    cv_url: '',
    email: '',
    whatsapp_url: '',
    calendly_url: '',

  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || '',
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
        website_url: profile.website_url || '',
        linkedin_url: profile.linkedin_url || '',
        twitter_url: profile.twitter_url || '',
        github_url: profile.github_url || '',
        n8n_cloud_url: profile.n8n_cloud_url || '',
        cv_url: profile.cv_url || '',
        email: profile.email || '',
        whatsapp_url: profile.whatsapp_url || '',
        calendly_url: profile.calendly_url || '',

      });
    }
  }, [profile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Format non supporté', { description: 'Seules les images sont acceptées.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning('Fichier trop volumineux', { description: 'La taille maximale est de 5 Mo.' });
      return;
    }

    setIsUploadingAvatar(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`;

      if (formData.avatar_url && formData.avatar_url.includes('/avatars/')) {
        const oldPath = formData.avatar_url.split('/avatars/')[1];
        if (oldPath) {
          await supabase.storage.from('avatars').remove([oldPath]);
        }
      }


      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) throw uploadError;


      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setFormData({ ...formData, avatar_url: urlData.publicUrl });
      toast.success('Avatar mis à jour', { description: 'Votre photo de profil est maintenant visible.' });
      onUpdate();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Upload impossible', { description: 'Veuillez réessayer.' });
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  const handleCVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.type !== 'application/pdf') {
      toast.warning('Format non supporté', { description: 'Seuls les fichiers PDF sont acceptés.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning('Fichier trop volumineux', { description: 'La taille maximale est de 5 Mo.' });
      return;
    }

    setIsUploadingCV(true);

    try {
      const fileName = `${user.id}/cv-${Date.now()}.pdf`;

      if (formData.cv_url) {
        const oldPath = formData.cv_url.split('/cvs/')[1];
        if (oldPath) {
          await supabase.storage.from('cvs').remove([oldPath]);
        }
      }

      const { error: uploadError } = await supabase.storage
        .from('cvs')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from('cvs')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ cv_url: urlData.publicUrl })
        .eq('user_id', user.id);

      if (updateError) {
        throw updateError;
      }

      setFormData({ ...formData, cv_url: urlData.publicUrl });
      toast.success('CV uploadé', { description: 'Votre CV est maintenant téléchargeable.' });
      onUpdate();
    } catch (error) {
      console.error('Error uploading CV:', error);
      toast.error('Upload impossible', { description: 'Veuillez réessayer.' });
    } finally {
      setIsUploadingCV(false);
      if (cvInputRef.current) {
        cvInputRef.current.value = '';
      }
    }
  };

  const handleRemoveCV = async () => {
    if (!user || !formData.cv_url) return;

    setIsUploadingCV(true);

    try {

      const path = formData.cv_url.split('/cvs/')[1];
      if (path) {
        await supabase.storage.from('cvs').remove([path]);
      }


      const { error } = await supabase
        .from('profiles')
        .update({ cv_url: null })
        .eq('user_id', user.id);

      if (error) throw error;

      setFormData({ ...formData, cv_url: '' });
      toast.success('CV supprimé', { description: 'Le fichier a été retiré de votre profil.' });
      onUpdate();
    } catch (error) {
      console.error('Error removing CV:', error);
      toast.error('Suppression impossible', { description: 'Veuillez réessayer.' });
    } finally {
      setIsUploadingCV(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    if (formData.username) {
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', formData.username)
        .neq('user_id', user.id)
        .maybeSingle();

      if (existingUser) {
        toast.warning('Nom d\'utilisateur indisponible', { description: 'Ce pseudo est déjà utilisé.' });
        setIsLoading(false);
        return;
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        username: formData.username || null,
        full_name: formData.full_name || null,
        bio: formData.bio || null,
        avatar_url: formData.avatar_url || null,
        website_url: formData.website_url || null,
        linkedin_url: formData.linkedin_url || null,
        twitter_url: formData.twitter_url || null,
        github_url: formData.github_url || null,
        n8n_cloud_url: formData.n8n_cloud_url || null,
        email: formData.email || null,
        whatsapp_url: formData.whatsapp_url || null,
        calendly_url: formData.calendly_url || null,

      })
      .eq('user_id', user.id);

    if (error) {
      toast.error('Sauvegarde impossible', { description: 'Veuillez vérifier les informations.' });
    } else {
      toast.success('Profil mis à jour', { description: 'Vos modifications sont en ligne.' });
      onUpdate();
    }

    setIsLoading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-display font-bold">Mon Profil</h2>
        <p className="text-muted-foreground">Personnalisez votre page portfolio</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informations de base</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={formData.avatar_url} />
                  <AvatarFallback>
                    <User className="w-8 h-8" />
                  </AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-white" />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Photo de profil</p>
                <p className="text-xs text-muted-foreground">Cliquez sur l'avatar pour changer la photo</p>
                <p className="text-xs text-muted-foreground">JPG, PNG ou GIF. Max 5 Mo.</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <div className="flex items-center">
                  <span className="text-sm text-muted-foreground mr-1">/portfolio/</span>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="votre-nom"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Votre URL de portfolio sera : /portfolio/{formData.username || 'votre-nom'}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="full_name">Nom complet</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="votre-nom & prénom"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Expert en automatisation spécialisé dans..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* CV Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-4 h-4" />
              CV / Portfolio PDF
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Uploadez votre CV au format PDF pour permettre aux visiteurs de le télécharger.
            </p>

            {formData.cv_url ? (
              <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                <FileText className="w-10 h-10 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">CV uploadé</p>
                  <a
                    href={formData.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    Voir le CV
                  </a>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleRemoveCV}
                  disabled={isUploadingCV}
                >
                  {isUploadingCV ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 p-8 border-2 border-dashed border-border rounded-lg">
                <FileUp className="w-10 h-10 text-muted-foreground" />
                <div className="text-center">
                  <p className="font-medium">Aucun CV uploadé</p>
                  <p className="text-sm text-muted-foreground">PDF uniquement, max 5 Mo</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => cvInputRef.current?.click()}
                  disabled={isUploadingCV}
                >
                  {isUploadingCV ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Upload en cours...
                    </>
                  ) : (
                    <>
                      <FileUp className="w-4 h-4 mr-2" />
                      Choisir un fichier
                    </>
                  )}
                </Button>
                <input
                  ref={cvInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleCVUpload}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Liens
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website_url">Site web</Label>
                <Input
                  id="website_url"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  placeholder="https://monsite.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="n8n_cloud_url">Profil Cloud</Label>
                <Input
                  id="n8n_cloud_url"
                  value={formData.n8n_cloud_url}
                  onChange={(e) => setFormData({ ...formData, n8n_cloud_url: e.target.value })}
                  placeholder="https://votre-profil-cloud..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin_url">LinkedIn</Label>
                <Input
                  id="linkedin_url"
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="twitter_url">Twitter</Label>
                <Input
                  id="twitter_url"
                  value={formData.twitter_url}
                  onChange={(e) => setFormData({ ...formData, twitter_url: e.target.value })}
                  placeholder="https://twitter.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github_url">GitHub</Label>
                <Input
                  id="github_url"
                  value={formData.github_url}
                  onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Widget Contact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Configurez vos options de contact pour le widget flottant sur votre portfolio.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email de contact
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@exemple.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp_url" className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-green-600" />
                  Lien WhatsApp
                </Label>
                <Input
                  id="whatsapp_url"
                  value={formData.whatsapp_url}
                  onChange={(e) => setFormData({ ...formData, whatsapp_url: e.target.value })}
                  placeholder="https://wa.me/33612345678"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="calendly_url" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Lien Calendly
                </Label>
                <Input
                  id="calendly_url"
                  value={formData.calendly_url}
                  onChange={(e) => setFormData({ ...formData, calendly_url: e.target.value })}
                  placeholder="https://calendly.com/votre-nom"
                />
                <p className="text-xs text-muted-foreground">
                  Permettez aux visiteurs de réserver un appel directement
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="gap-2" disabled={isLoading}>
          <Save className="w-4 h-4" />
          {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      </form>

      {/* Social Sharing */}
      {formData.username && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Partager votre portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <SocialShareButtons
              portfolioUrl={`${window.location.origin}/portfolio/${formData.username}`}
              title={`Portfolio Autofolio de ${formData.full_name || formData.username}`}
              description={formData.bio || undefined}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}