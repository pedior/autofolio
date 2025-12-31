-- Ajouter les colonnes de statistiques à la table profiles pour calculer un score professionnel
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS profile_views INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS contact_clicks INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS cv_downloads INTEGER NOT NULL DEFAULT 0;

-- Créer une table pour tracker les événements d'analytics par profil
CREATE TABLE IF NOT EXISTS public.profile_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'contact', 'cv_download')),
  visitor_ip TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Activer RLS sur la table analytics
ALTER TABLE public.profile_analytics ENABLE ROW LEVEL SECURITY;

-- Politique: tout le monde peut insérer des événements (tracking)
CREATE POLICY "Anyone can insert analytics events"
ON public.profile_analytics
FOR INSERT
WITH CHECK (true);

-- Politique: les propriétaires peuvent voir leurs propres analytics
CREATE POLICY "Users can view their own analytics"
ON public.profile_analytics
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = profile_analytics.profile_id 
    AND profiles.user_id = auth.uid()
  )
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_profile_analytics_profile_id ON public.profile_analytics(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_analytics_event_type ON public.profile_analytics(event_type);