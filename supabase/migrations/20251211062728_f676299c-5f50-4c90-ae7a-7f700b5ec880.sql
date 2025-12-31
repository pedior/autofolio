-- Ajouter les colonnes de personnalisation à la table profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS theme TEXT DEFAULT 'default',
ADD COLUMN IF NOT EXISTS font TEXT DEFAULT 'inter';