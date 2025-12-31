-- Add contact widget fields to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS whatsapp_url text,
ADD COLUMN IF NOT EXISTS calendly_url text,
ADD COLUMN IF NOT EXISTS email text;

-- Update case_studies table with richer structure for AI generation
ALTER TABLE public.case_studies 
ADD COLUMN IF NOT EXISTS problem text,
ADD COLUMN IF NOT EXISTS solution text,
ADD COLUMN IF NOT EXISTS benefits text[],
ADD COLUMN IF NOT EXISTS metrics jsonb,
ADD COLUMN IF NOT EXISTS category text,
ADD COLUMN IF NOT EXISTS complexity text,
ADD COLUMN IF NOT EXISTS time_saved text,
ADD COLUMN IF NOT EXISTS target_audience text,
ADD COLUMN IF NOT EXISTS workflow_id uuid REFERENCES public.workflows(id) ON DELETE SET NULL;