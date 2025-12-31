-- Add proof_url column for certification evidence
ALTER TABLE public.certification_requests
ADD COLUMN proof_url text;