import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { MessageSquare, Mail, User, Clock, Loader2, Inbox } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
    id: string;
    created_at: string;
    sender_name: string;
    sender_email: string;
    message: string;
    is_read: boolean;
}

interface MessagesTabProps {
    profileId?: string;
}

export function MessagesTab({ profileId }: MessagesTabProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profileId) {
            fetchMessages();
        }
    }, [profileId]);

    const fetchMessages = async () => {
        try {
            const { data, error } = await supabase
                .from('contact_messages')
                .select('*')
                .eq('profile_id', profileId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setMessages(data || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                        <Inbox className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">Aucun message</h3>
                        <p className="text-muted-foreground max-w-sm mt-2">
                            Vous n'avez pas encore reçu de messages via votre formulaire de contact.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-display font-bold">Messages reçus</h2>
                    <p className="text-muted-foreground">
                        {messages.length} message{messages.length > 1 ? 's' : ''} de contact
                    </p>
                </div>
            </div>

            <div className="grid gap-4">
                {messages.map((message) => (
                    <Card key={message.id} className="transition-all hover:border-primary/50">
                        <CardHeader className="pb-3">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                        {message.sender_name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{message.sender_name}</CardTitle>
                                        <div className="flex items-center text-sm text-muted-foreground gap-2">
                                            <Mail className="w-3 h-3" />
                                            <a href={`mailto:${message.sender_email}`} className="hover:text-primary transition-colors">
                                                {message.sender_email}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1 rounded-full w-fit">
                                    <Clock className="w-3 h-3" />
                                    {format(new Date(message.created_at), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-muted/30 p-4 rounded-lg text-sm leading-relaxed whitespace-pre-wrap">
                                {message.message}
                            </div>
                            <div className="mt-4 flex justify-end">
                                <a
                                    href={`mailto:${message.sender_email}?subject=Réponse à votre message sur Autofolio`}
                                    className="text-sm font-medium text-primary hover:underline flex items-center gap-2"
                                >
                                    <MessageSquare className="w-4 h-4" />
                                    Répondre par email
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
