-- Create certifications/badges table for verified n8n experts
CREATE TABLE public.certifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_type TEXT NOT NULL CHECK (badge_type IN ('verified_expert', 'n8n_certified', 'top_contributor', 'community_leader')),
  badge_name TEXT NOT NULL,
  description TEXT,
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  issued_by UUID REFERENCES auth.users(id),
  verification_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_type)
);

-- Enable Row Level Security
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;

-- Anyone can view active certifications (public for portfolio display)
CREATE POLICY "Active certifications are viewable by everyone" 
ON public.certifications 
FOR SELECT 
USING (is_active = true);

-- Only admins can insert/update/delete certifications
CREATE POLICY "Admins can manage certifications" 
ON public.certifications 
FOR ALL 
TO authenticated 
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create index for faster lookups
CREATE INDEX idx_certifications_user_id ON public.certifications(user_id);
CREATE INDEX idx_certifications_badge_type ON public.certifications(badge_type);

-- Add comment
COMMENT ON TABLE public.certifications IS 'Stores verified expert badges and certifications for n8n professionals';