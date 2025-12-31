-- Create storage bucket for certification proofs
INSERT INTO storage.buckets (id, name, public)
VALUES ('certification-proofs', 'certification-proofs', false);

-- Users can upload their own proofs
CREATE POLICY "Users can upload their own proofs"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'certification-proofs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can view their own proofs
CREATE POLICY "Users can view their own proofs"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'certification-proofs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Admins can view all proofs
CREATE POLICY "Admins can view all certification proofs"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'certification-proofs' 
  AND has_role(auth.uid(), 'admin')
);