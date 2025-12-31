-- Ajouter le champ cv_url à la table profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS cv_url TEXT;

-- Créer le bucket pour les CVs
INSERT INTO storage.buckets (id, name, public)
VALUES ('cvs', 'cvs', true)
ON CONFLICT (id) DO NOTHING;

-- Politique: tout le monde peut voir les CVs
CREATE POLICY "CVs are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'cvs');

-- Politique: les utilisateurs peuvent uploader leur propre CV
CREATE POLICY "Users can upload their own CV"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Politique: les utilisateurs peuvent mettre à jour leur propre CV
CREATE POLICY "Users can update their own CV"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Politique: les utilisateurs peuvent supprimer leur propre CV
CREATE POLICY "Users can delete their own CV"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);