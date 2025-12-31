import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  MessageCircle,
  Mail,
  Calendar,
  Linkedin,
  Send,
  X,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ContactWidgetProps {
  profile: {
    id: string;
    full_name: string | null;
    email?: string | null;
    linkedin_url?: string | null;
    whatsapp_url?: string | null;
    calendly_url?: string | null;
  };
  onContactClick?: () => void;
}

export function ContactWidget({ profile, onContactClick }: ContactWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSending, setIsSending] = useState(false);

  const hasContactOptions = profile.email || profile.linkedin_url || profile.whatsapp_url || profile.calendly_url;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    try {
      const { error } = await supabase.from('contact_messages').insert({
        profile_id: profile.id,
        sender_name: formData.name,
        sender_email: formData.email,
        message: formData.message,
      });

      if (error) throw error;

      toast.success('Message envoyé', {
        description: `${profile.full_name || 'L\'expert'} a bien reçu votre message.`
      });

      setFormData({ name: '', email: '', message: '' });
      setIsOpen(false);
      onContactClick?.();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Erreur lors de l\'envoi', {
        description: 'Veuillez réessayer ou utiliser un autre moyen de contact.'
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleExternalClick = () => {
    onContactClick?.();
  };

  if (!hasContactOptions) return null;

  return (
    <>
      {/* Floating Contact Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              size="lg"
              className="rounded-full w-14 h-14 shadow-glow hover:shadow-glow-lg transition-all group"
            >
              <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Contacter {profile.full_name || 'l\'expert'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Quick Contact Options */}
              <div className="grid grid-cols-2 gap-3">
                {profile.whatsapp_url && (
                  <a
                    href={profile.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleExternalClick}
                  >
                    <Button variant="outline" className="w-full gap-2 h-12 hover:bg-green-500/10 hover:border-green-500/50 hover:text-green-600">
                      <MessageCircle className="w-5 h-5" />
                      WhatsApp
                    </Button>
                  </a>
                )}
                {profile.calendly_url && (
                  <a
                    href={profile.calendly_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleExternalClick}
                  >
                    <Button variant="outline" className="w-full gap-2 h-12 hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-600">
                      <Calendar className="w-5 h-5" />
                      Calendly
                    </Button>
                  </a>
                )}
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleExternalClick}
                  >
                    <Button variant="outline" className="w-full gap-2 h-12 hover:bg-blue-600/10 hover:border-blue-600/50 hover:text-blue-700">
                      <Linkedin className="w-5 h-5" />
                      LinkedIn
                    </Button>
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    onClick={handleExternalClick}
                  >
                    <Button variant="outline" className="w-full gap-2 h-12 hover:bg-primary/10 hover:border-primary/50">
                      <Mail className="w-5 h-5" />
                      Email
                    </Button>
                  </a>
                )}
              </div>

              {/* Divider */}
              {profile.email && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        ou envoyez un message
                      </span>
                    </div>
                  </div>

                  {/* Contact Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="contact-name">Nom</Label>
                        <Input
                          id="contact-name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Votre nom"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-email">Email</Label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="votre@email.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-message">Message</Label>
                      <Textarea
                        id="contact-message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Décrivez votre projet d'automatisation..."
                        rows={4}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full gap-2" disabled={isSending}>
                      {isSending ? (
                        <>Envoi en cours...</>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Envoyer le message
                        </>
                      )}
                    </Button>
                  </form>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
