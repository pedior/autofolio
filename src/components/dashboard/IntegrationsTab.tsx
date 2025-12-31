import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, Zap, Star, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';

interface Integration {
  id: string;
  name: string;
  icon_url: string | null;
  expertise_level: number;
}

interface IntegrationsTabProps {
  userId: string;
}

type Category = 'all' | 'crm' | 'marketing' | 'communication' | 'productivity' | 'ecommerce' | 'development' | 'ai' | 'automation' | 'finance';

const categories: { id: Category; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'crm', label: 'CRM' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'communication', label: 'Communication' },
  { id: 'productivity', label: 'Productivité' },
  { id: 'ecommerce', label: 'E-commerce' },
  { id: 'development', label: 'Développement' },
  { id: 'ai', label: 'IA' },
  { id: 'automation', label: 'Automatisation' },
  { id: 'finance', label: 'Finance' },
];

const popularIntegrations: { name: string; icon: string; category: Category }[] = [
  // Communication
  { name: 'Slack', icon: 'https://cdn.simpleicons.org/slack', category: 'communication' },
  { name: 'Discord', icon: 'https://cdn.simpleicons.org/discord', category: 'communication' },
  { name: 'Telegram', icon: 'https://cdn.simpleicons.org/telegram', category: 'communication' },
  { name: 'Microsoft Teams', icon: 'https://cdn.simpleicons.org/microsoftteams', category: 'communication' },
  { name: 'WhatsApp', icon: 'https://cdn.simpleicons.org/whatsapp', category: 'communication' },
  { name: 'Gmail', icon: 'https://cdn.simpleicons.org/gmail', category: 'communication' },
  { name: 'Outlook', icon: 'https://cdn.simpleicons.org/microsoftoutlook', category: 'communication' },
  { name: 'Twilio', icon: 'https://cdn.simpleicons.org/twilio', category: 'communication' },

  // CRM
  { name: 'HubSpot', icon: 'https://cdn.simpleicons.org/hubspot', category: 'crm' },
  { name: 'Salesforce', icon: 'https://cdn.simpleicons.org/salesforce', category: 'crm' },
  { name: 'Pipedrive', icon: 'https://cdn.simpleicons.org/pipedrive', category: 'crm' },
  { name: 'Zoho CRM', icon: 'https://cdn.simpleicons.org/zoho', category: 'crm' },
  { name: 'Monday.com', icon: 'https://cdn.simpleicons.org/mondaydotcom', category: 'crm' },

  // Marketing
  { name: 'Mailchimp', icon: 'https://cdn.simpleicons.org/mailchimp', category: 'marketing' },
  { name: 'Brevo', icon: 'https://cdn.simpleicons.org/brevo', category: 'marketing' },
  { name: 'ActiveCampaign', icon: 'https://cdn.simpleicons.org/activecampaign', category: 'marketing' },
  { name: 'Klaviyo', icon: 'https://cdn.simpleicons.org/klaviyo', category: 'marketing' },
  { name: 'ConvertKit', icon: 'https://cdn.simpleicons.org/convertkit', category: 'marketing' },
  { name: 'Google Ads', icon: 'https://cdn.simpleicons.org/googleads', category: 'marketing' },
  { name: 'Meta Ads', icon: 'https://cdn.simpleicons.org/meta', category: 'marketing' },

  // Productivity
  { name: 'Notion', icon: 'https://cdn.simpleicons.org/notion/000000', category: 'productivity' },
  { name: 'Airtable', icon: 'https://cdn.simpleicons.org/airtable', category: 'productivity' },
  { name: 'Google Sheets', icon: 'https://cdn.simpleicons.org/googlesheets/34A853', category: 'productivity' },
  { name: 'Google Drive', icon: 'https://cdn.simpleicons.org/googledrive', category: 'productivity' },
  { name: 'Dropbox', icon: 'https://cdn.simpleicons.org/dropbox', category: 'productivity' },
  { name: 'Trello', icon: 'https://cdn.simpleicons.org/trello', category: 'productivity' },
  { name: 'Asana', icon: 'https://cdn.simpleicons.org/asana', category: 'productivity' },
  { name: 'Jira', icon: 'https://cdn.simpleicons.org/jira', category: 'productivity' },
  { name: 'ClickUp', icon: 'https://cdn.simpleicons.org/clickup', category: 'productivity' },
  { name: 'Todoist', icon: 'https://cdn.simpleicons.org/todoist', category: 'productivity' },
  { name: 'Calendly', icon: 'https://cdn.simpleicons.org/calendly', category: 'productivity' },

  // E-commerce
  { name: 'Shopify', icon: 'https://cdn.simpleicons.org/shopify', category: 'ecommerce' },
  { name: 'WooCommerce', icon: 'https://cdn.simpleicons.org/woocommerce', category: 'ecommerce' },
  { name: 'Stripe', icon: 'https://cdn.simpleicons.org/stripe', category: 'ecommerce' },
  { name: 'PayPal', icon: 'https://cdn.simpleicons.org/paypal', category: 'ecommerce' },
  { name: 'Magento', icon: 'https://cdn.simpleicons.org/magento', category: 'ecommerce' },
  { name: 'BigCommerce', icon: 'https://cdn.simpleicons.org/bigcommerce', category: 'ecommerce' },
  { name: 'PrestaShop', icon: 'https://cdn.simpleicons.org/prestashop', category: 'ecommerce' },

  // Development
  { name: 'GitHub', icon: 'https://cdn.simpleicons.org/github/000000', category: 'development' },
  { name: 'GitLab', icon: 'https://cdn.simpleicons.org/gitlab', category: 'development' },
  { name: 'Supabase', icon: 'https://cdn.simpleicons.org/supabase', category: 'development' },
  { name: 'Firebase', icon: 'https://cdn.simpleicons.org/firebase', category: 'development' },
  { name: 'MongoDB', icon: 'https://cdn.simpleicons.org/mongodb', category: 'development' },
  { name: 'PostgreSQL', icon: 'https://cdn.simpleicons.org/postgresql', category: 'development' },
  { name: 'Vercel', icon: 'https://cdn.simpleicons.org/vercel/000000', category: 'development' },
  { name: 'Netlify', icon: 'https://cdn.simpleicons.org/netlify', category: 'development' },
  { name: 'AWS', icon: 'https://cdn.simpleicons.org/amazonaws/000000', category: 'development' },

  // AI
  { name: 'OpenAI', icon: 'https://cdn.simpleicons.org/openai/000000', category: 'ai' },
  { name: 'Claude', icon: 'https://cdn.simpleicons.org/anthropic/000000', category: 'ai' },
  { name: 'Perplexity', icon: 'https://cdn.simpleicons.org/perplexity/000000', category: 'ai' },
  { name: 'Hugging Face', icon: 'https://cdn.simpleicons.org/huggingface', category: 'ai' },
  { name: 'Replicate', icon: 'https://cdn.simpleicons.org/replicate/000000', category: 'ai' },
  { name: 'ElevenLabs', icon: 'https://cdn.simpleicons.org/elevenlabs/000000', category: 'ai' },

  // Automation
  { name: 'Zapier', icon: 'https://cdn.simpleicons.org/zapier', category: 'automation' },
  { name: 'Make', icon: 'https://cdn.simpleicons.org/make', category: 'automation' },
  { name: 'n8n', icon: 'https://cdn.simpleicons.org/n8n', category: 'automation' },
  { name: 'IFTTT', icon: 'https://cdn.simpleicons.org/ifttt', category: 'automation' },
  { name: 'Pipedream', icon: 'https://cdn.simpleicons.org/pipedream', category: 'automation' },

  // Finance
  { name: 'QuickBooks', icon: 'https://cdn.simpleicons.org/quickbooks', category: 'finance' },
  { name: 'Xero', icon: 'https://cdn.simpleicons.org/xero', category: 'finance' },
  { name: 'Wise', icon: 'https://cdn.simpleicons.org/wise', category: 'finance' },
  { name: 'Revolut', icon: 'https://cdn.simpleicons.org/revolut/000000', category: 'finance' },
];

export function IntegrationsTab({ userId }: IntegrationsTabProps) {
  const { isPro } = useSubscription();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<{ name: string; icon: string } | null>(null);
  const [expertiseLevel, setExpertiseLevel] = useState(3);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [formData, setFormData] = useState({
    name: '',
    icon_url: '',
    expertise_level: 3,
  });

  useEffect(() => {
    fetchIntegrations();
  }, [userId]);

  const fetchIntegrations = async () => {
    const { data } = await supabase
      .from('integrations')
      .select('*')
      .eq('user_id', userId)
      .order('expertise_level', { ascending: false });

    if (data) setIntegrations(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase
      .from('integrations')
      .insert({
        user_id: userId,
        name: formData.name,
        icon_url: formData.icon_url || null,
        expertise_level: formData.expertise_level,
      });

    if (error) {
      toast.error('Ajout impossible', { description: 'Veuillez réessayer.' });
    } else {
      toast.success('Intégration ajoutée', { description: `${formData.name} ajouté à votre profil.` });
      fetchIntegrations();
      resetForm();
    }
  };

  const openQuickAddDialog = (app: { name: string; icon: string }) => {
    const existing = integrations.find(i => i.name.toLowerCase() === app.name.toLowerCase());
    if (existing) {
      toast.info('Déjà ajouté', { description: `${app.name} fait déjà partie de vos intégrations.` });
      return;
    }
    setSelectedApp(app);
    setExpertiseLevel(3);
    setIsQuickAddOpen(true);
  };

  const handleQuickAddConfirm = async () => {
    if (!selectedApp) return;

    const { error } = await supabase
      .from('integrations')
      .insert({
        user_id: userId,
        name: selectedApp.name,
        icon_url: selectedApp.icon,
        expertise_level: expertiseLevel,
      });

    if (error) {
      toast.error('Ajout impossible', { description: 'Veuillez réessayer.' });
    } else {
      toast.success(`${selectedApp.name} ajouté`, { description: 'L\'intégration apparaît sur votre portfolio.' });
      fetchIntegrations();
    }
    setIsQuickAddOpen(false);
    setSelectedApp(null);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('integrations').delete().eq('id', id);

    if (error) {
      toast.error('Suppression impossible', { description: 'Veuillez réessayer.' });
    } else {
      toast.success('Intégration supprimée', { description: 'L\'intégration a été retirée de votre profil.' });
      fetchIntegrations();
    }
  };

  const resetForm = () => {
    setFormData({ name: '', icon_url: '', expertise_level: 3 });
    setIsOpen(false);
  };

  const filteredIntegrations = popularIntegrations.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold">Mes Intégrations</h2>
          <p className="text-muted-foreground">Les apps et services que vous maîtrisez</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="gap-2"
              onClick={(e) => {
                if (!isPro && integrations.length >= 4) {
                  e.preventDefault();
                  toast.error("Limite atteinte (4 intégrations)", {
                    description: "Passez Pro pour ajouter plus d'intégrations.",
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle intégration</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l'app *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ex: Slack, Notion, Airtable..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="icon_url">URL de l'icône</Label>
                <Input
                  id="icon_url"
                  value={formData.icon_url}
                  onChange={(e) => setFormData({ ...formData, icon_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>Niveau d'expertise</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData({ ...formData, expertise_level: level })}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${level <= formData.expertise_level ? 'fill-primary text-primary' : 'text-muted-foreground'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit">Ajouter</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick add dialog with expertise selection */}
      <Dialog open={isQuickAddOpen} onOpenChange={setIsQuickAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter {selectedApp?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center">
                {selectedApp?.icon && (
                  <img
                    src={selectedApp.icon}
                    alt={selectedApp.name}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-center block">Quel est votre niveau d'expertise ?</Label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setExpertiseLevel(level)}
                    className="p-2 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${level <= expertiseLevel ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground">
                {expertiseLevel === 1 && 'Débutant'}
                {expertiseLevel === 2 && 'Intermédiaire'}
                {expertiseLevel === 3 && 'Confirmé'}
                {expertiseLevel === 4 && 'Avancé'}
                {expertiseLevel === 5 && 'Expert'}
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setIsQuickAddOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleQuickAddConfirm} className="gap-2">
              <Plus className="w-4 h-4" />
              Ajouter
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Search and filter */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Ajout rapide</h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher une intégration..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCategory === cat.id
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Integrations grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2">
          {filteredIntegrations.map((app) => {
            const isAdded = integrations.some(i => i.name.toLowerCase() === app.name.toLowerCase());
            return (
              <button
                key={app.name}
                onClick={() => {
                  if (!isPro && integrations.length >= 4 && !isAdded) {
                    toast.error("Limite atteinte (4 intégrations)", {
                      description: "Passez Pro pour ajouter plus d'intégrations.",
                      action: {
                        label: "Upgrade",
                        onClick: () => window.location.href = '/dashboard?tab=subscription'
                      }
                    });
                    return;
                  }
                  openQuickAddDialog(app);
                }}
                disabled={isAdded}
                className={`group relative flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${isAdded
                  ? 'bg-primary/5 border-primary/30 cursor-default'
                  : 'bg-card border-border hover:border-primary/50 hover:bg-primary/5 hover:shadow-md'
                  }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden ${isAdded ? 'opacity-60' : ''}`}>
                  <img
                    src={app.icon}
                    alt={app.name}
                    className="w-6 h-6 object-contain dark:invert-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <Zap className="w-5 h-5 text-primary hidden" />
                </div>
                <span className={`text-xs font-medium text-center leading-tight line-clamp-2 ${isAdded ? 'text-muted-foreground' : 'text-foreground'}`}>
                  {app.name}
                </span>
                {isAdded && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {!isAdded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus className="w-5 h-5 text-primary" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {filteredIntegrations.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Aucune intégration trouvée</p>
          </div>
        )}
      </div>

      {/* My integrations */}
      {integrations.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Mes intégrations ({integrations.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {integrations.map((integration) => (
              <Card key={integration.id} className="group hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {integration.icon_url ? (
                        <img
                          src={integration.icon_url}
                          alt={integration.name}
                          className="w-10 h-10 rounded-lg object-contain"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                          <Zap className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-medium">{integration.name}</h3>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <Star
                              key={level}
                              className={`w-3 h-3 ${level <= integration.expertise_level ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDelete(integration.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {integrations.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Zap className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Aucune intégration</h3>
            <p className="text-muted-foreground">
              Cliquez sur une intégration ci-dessus pour l'ajouter à votre profil
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}