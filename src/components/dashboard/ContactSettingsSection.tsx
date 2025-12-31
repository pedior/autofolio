import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle, Calendar, Mail } from 'lucide-react';

interface ContactSettingsProps {
  email: string;
  whatsappUrl: string;
  calendlyUrl: string;
  onChange: (field: string, value: string) => void;
}

export function ContactSettingsSection({ email, whatsappUrl, calendlyUrl, onChange }: ContactSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          Widget Contact
        </CardTitle>
        <CardDescription>
          Configurez vos options de contact pour que les visiteurs puissent vous joindre facilement
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Email de contact
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="contact@exemple.com"
          />
          <p className="text-xs text-muted-foreground">
            Les visiteurs pourront vous envoyer un message directement
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsapp" className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-green-600" />
            Lien WhatsApp
          </Label>
          <Input
            id="whatsapp"
            value={whatsappUrl}
            onChange={(e) => onChange('whatsapp_url', e.target.value)}
            placeholder="https://wa.me/33612345678"
          />
          <p className="text-xs text-muted-foreground">
            Format: https://wa.me/[numéro sans espaces ni +]
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="calendly" className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            Lien Calendly
          </Label>
          <Input
            id="calendly"
            value={calendlyUrl}
            onChange={(e) => onChange('calendly_url', e.target.value)}
            placeholder="https://calendly.com/votre-nom"
          />
          <p className="text-xs text-muted-foreground">
            Permettez aux visiteurs de réserver un appel directement
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
