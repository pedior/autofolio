import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface Subscription {
    id: string;
    user_id: string;
    status: 'active' | 'canceled' | 'past_due' | 'trialing' | null;
    plan: string | null;
    current_period_end: string | null;
}

export function useSubscription() {
    const { user } = useAuth();
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchSubscription();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchSubscription = async () => {
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .select('*')
                .eq('user_id', user!.id)
                .maybeSingle();

            if (!error && data) {
                setSubscription(data);
            }
        } catch (error) {
            console.error('Error fetching subscription:', error);
        } finally {
            setLoading(false);
        }
    };

    const isPro = subscription?.plan === 'pro' && (subscription?.status === 'active' || subscription?.status === 'trialing');

    return {
        subscription,
        loading,
        isPro,
        checkProAccess: () => isPro
    };
}
