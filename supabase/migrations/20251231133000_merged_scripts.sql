
-- File: add_admin_rls_policy.sql
-- Ajouter une politique RLS pour permettre aux admins de lire tous les abonnements
-- Ã€ exÃ©cuter dans le SQL Editor de Supabase

-- 1. CrÃ©er la politique pour les admins
CREATE POLICY "Admins can view all subscriptions" ON public.subscriptions
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 2. VÃ©rifier que la politique a Ã©tÃ© crÃ©Ã©e
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'subscriptions';

-- File: add_analytics_rls.sql
-- Ajouter une politique RLS pour permettre aux admins de lire profile_analytics
CREATE POLICY "Admins can view all profile_analytics" ON public.profile_analytics
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- File: add_full_admin_rls.sql


-- 1. PROFILES - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all profiles" ON public.profiles
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all profiles" ON public.profiles
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 2. WORKFLOWS - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all workflows" ON public.workflows
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all workflows" ON public.workflows
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all workflows" ON public.workflows
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 3. CASE STUDIES - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all case_studies" ON public.case_studies
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all case_studies" ON public.case_studies
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all case_studies" ON public.case_studies
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 4. INTEGRATIONS - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all integrations" ON public.integrations
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all integrations" ON public.integrations
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all integrations" ON public.integrations
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 5. SUBSCRIPTIONS - Admins peuvent tout voir et modifier
-- (DÃ©jÃ  crÃ©Ã© prÃ©cÃ©demment, mais on ajoute UPDATE et DELETE)
CREATE POLICY "Admins can update all subscriptions" ON public.subscriptions
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all subscriptions" ON public.subscriptions
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 6. CERTIFICATIONS - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all certifications" ON public.certifications
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all certifications" ON public.certifications
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all certifications" ON public.certifications
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 7. CERTIFICATION REQUESTS - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all certification_requests" ON public.certification_requests
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all certification_requests" ON public.certification_requests
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all certification_requests" ON public.certification_requests
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- 8. USER ROLES - Admins peuvent tout voir et modifier
CREATE POLICY "Admins can view all user_roles" ON public.user_roles
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert user_roles" ON public.user_roles
FOR INSERT
TO public
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all user_roles" ON public.user_roles
FOR UPDATE
TO public
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete all user_roles" ON public.user_roles
FOR DELETE
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- VÃ‰RIFICATION
-- ============================================

-- Lister toutes les politiques admin crÃ©Ã©es
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE policyname LIKE '%Admin%'
ORDER BY tablename, cmd;

-- File: add_is_suspended_column.sql
-- Ajouter la colonne is_suspended manquante Ã  la table profiles
-- NÃ©cessaire pour la page AdminUsers

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN NOT NULL DEFAULT false;

-- RafraÃ®chir le cache du schÃ©ma (optionnel mais recommandÃ©)
NOTIFY pgrst, 'reload schema';

-- File: add_payment_orders_rls.sql
-- RLS pour que l'admin puisse voir les commandes
DROP POLICY IF EXISTS "Admins can view all payment_orders" ON public.payment_orders;

CREATE POLICY "Admins can view all payment_orders" ON public.payment_orders
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin'));

-- File: check_my_admin_status.sql
-- VÃ©rifier mes propres rÃ´les et permissions
SELECT 
  auth.uid() as my_uid,
  (SELECT email FROM auth.users WHERE id = auth.uid()) as my_email,
  public.has_role(auth.uid(), 'admin') as is_admin_via_function;

-- VÃ©rifier le contenu brut de user_roles pour moi
SELECT * FROM public.user_roles WHERE user_id = auth.uid();

-- Lister tous les users (juste pour voir si la requÃªte de base passe)
SELECT count(*) as total_profiles FROM public.profiles;

-- Tester la politique RLS 'Admins can view all profiles'
SELECT * FROM pg_policies WHERE policyname = 'Admins can view all profiles';

-- File: check_payment_tables.sql
-- VÃ©rifier s'il existe une table de paiements
SELECT * 
FROM information_schema.tables 
WHERE table_name LIKE '%pay%' OR table_name LIKE '%invoice%' OR table_name LIKE '%order%';

-- File: check_profiles_rls.sql
-- VÃ©rifier les politiques RLS sur la table profiles
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'profiles';

-- Tester si l'admin peut lire les profils (avec jointure subscriptions)
SELECT 
    p.user_id,
    p.email,
    p.full_name,
    s.status,
    s.plan
FROM profiles p
LEFT JOIN subscriptions s ON p.user_id = s.user_id;

-- File: check_profiles_schema.sql
SELECT 
    column_name, 
    data_type 
FROM 
    information_schema.columns 
WHERE 
    table_name = 'profiles';

-- File: check_rls_subscriptions.sql
-- VÃ©rifier les politiques RLS sur la table subscriptions
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'subscriptions';

-- Tester si l'admin peut lire les abonnements
SELECT * FROM subscriptions;

-- VÃ©rifier si l'utilisateur actuel a le rÃ´le admin
SELECT public.has_role(auth.uid(), 'admin');

-- File: check_subs_data.sql
-- VÃ©rifier le contenu brut de subscriptions
SELECT * FROM subscriptions;

-- Tester la jointure utilisÃ©e dans le code
SELECT 
    s.*,
    p.full_name,
    p.email
FROM subscriptions s
JOIN profiles p ON s.user_id = p.user_id; -- ou p.id selon la clÃ©

-- VÃ©rifier RLS sur subscriptions
SELECT count(*) FROM subscriptions;

-- File: create_admin.sql
-- Script pour crÃ©er un compte administrateur
-- Ã€ exÃ©cuter dans l'Ã©diteur SQL de Supabase

-- Ã‰TAPE 1 : CrÃ©er l'utilisateur dans Supabase Auth
-- âš ï¸ Cette Ã©tape doit Ãªtre faite manuellement dans le Dashboard Supabase :
-- 1. Aller dans Authentication > Users
-- 2. Cliquer sur "Add user" > "Create new user"
-- 3. Entrer l'email et le mot de passe
-- 4. Copier l'UUID de l'utilisateur crÃ©Ã©

-- Ã‰TAPE 2 : Attribuer le rÃ´le admin
-- Remplacer 'VOTRE_USER_ID' par l'UUID de l'utilisateur crÃ©Ã© Ã  l'Ã©tape 1

-- Exemple :
-- INSERT INTO public.user_roles (user_id, role)
-- VALUES ('12345678-1234-1234-1234-123456789012', 'admin');

-- OU utiliser cette requÃªte pour attribuer le rÃ´le admin Ã  un utilisateur existant par email :
DO $$
DECLARE
  admin_user_id UUID;
BEGIN
  -- Remplacer 'admin@autofolio.app' par votre email admin
  SELECT id INTO admin_user_id
  FROM auth.users
  WHERE email = 'admin@autofolio.app';

  IF admin_user_id IS NOT NULL THEN
    -- VÃ©rifier si le rÃ´le existe dÃ©jÃ 
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = admin_user_id AND role = 'admin'
    ) THEN
      -- Attribuer le rÃ´le admin
      INSERT INTO public.user_roles (user_id, role)
      VALUES (admin_user_id, 'admin');
      
      RAISE NOTICE 'RÃ´le admin attribuÃ© Ã  l''utilisateur %', admin_user_id;
    ELSE
      RAISE NOTICE 'L''utilisateur % a dÃ©jÃ  le rÃ´le admin', admin_user_id;
    END IF;
  ELSE
    RAISE NOTICE 'Aucun utilisateur trouvÃ© avec cet email';
  END IF;
END $$;

-- Ã‰TAPE 3 : VÃ©rifier que le rÃ´le a Ã©tÃ© attribuÃ©
SELECT 
  u.email,
  ur.role
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE ur.role = 'admin';

-- File: create_analytics_sync_trigger.sql
-- CrÃ©er un trigger pour synchroniser profile_analytics avec profile_views
-- Ã€ exÃ©cuter dans le SQL Editor de Supabase

-- Fonction trigger pour incrÃ©menter les compteurs dans profiles
CREATE OR REPLACE FUNCTION sync_profile_analytics_to_counters()
RETURNS TRIGGER AS $$
BEGIN
  -- IncrÃ©menter le compteur appropriÃ© selon le type d'Ã©vÃ©nement
  IF NEW.event_type = 'view' THEN
    UPDATE public.profiles
    SET profile_views = profile_views + 1
    WHERE id = NEW.profile_id;
  ELSIF NEW.event_type = 'contact' THEN
    UPDATE public.profiles
    SET contact_clicks = contact_clicks + 1
    WHERE id = NEW.profile_id;
  ELSIF NEW.event_type = 'cv_download' THEN
    UPDATE public.profiles
    SET cv_downloads = cv_downloads + 1
    WHERE id = NEW.profile_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- CrÃ©er le trigger sur profile_analytics
CREATE TRIGGER sync_analytics_counters
AFTER INSERT ON public.profile_analytics
FOR EACH ROW
EXECUTE FUNCTION sync_profile_analytics_to_counters();

-- VÃ©rifier que le trigger a Ã©tÃ© crÃ©Ã©
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'sync_analytics_counters';

-- File: debug_dashboard.sql
-- Script de vÃ©rification des donnÃ©es pour le dashboard admin
-- Ã€ exÃ©cuter dans le SQL Editor de Supabase

-- 1. VÃ©rifier le nombre de workflows
SELECT COUNT(*) as total_workflows FROM workflows;
SELECT COUNT(*) as public_workflows FROM workflows WHERE is_public = true;

-- 2. VÃ©rifier le nombre de case studies  
SELECT COUNT(*) as total_case_studies FROM case_studies;

-- 3. VÃ©rifier les politiques RLS sur workflows
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'workflows';

-- 4. VÃ©rifier les politiques RLS sur case_studies
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'case_studies';

-- 5. Tester la requÃªte exacte utilisÃ©e par le dashboard (en tant qu'admin)
SELECT id FROM workflows WHERE is_public = true;
SELECT id FROM case_studies;

-- 6. VÃ©rifier si des workflows existent (peu importe la visibilitÃ©)
SELECT 
  id,
  title,
  is_public,
  user_id,
  created_at
FROM workflows
ORDER BY created_at DESC
LIMIT 10;

-- 7. VÃ©rifier si des case studies existent
SELECT 
  id,
  title,
  user_id,
  created_at
FROM case_studies
ORDER BY created_at DESC
LIMIT 10;

-- File: fix_admin_profiles_access.sql
-- RE-APPLIQUER la politique admin sur PROFILES
-- Parfois les politiques par dÃ©faut bloquent tout

-- 1. Supprimer l'ancienne politique si elle existe (pour Ã©viter les conflits ou rÃ¨gles obsolÃ¨tes)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- 2. CrÃ©er la politique
CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT
TO public
USING (
  -- L'utilisateur est admin
  public.has_role(auth.uid(), 'admin') 
  OR 
  -- OU c'est son propre profil (pour ne pas casser l'appli utilisateur)
  auth.uid() = user_id
);

-- 3. VÃ©rifier aussi subscriptions qui est utilisÃ© dans la page
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON public.subscriptions;
CREATE POLICY "Admins can view all subscriptions" ON public.subscriptions
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id);

-- 4. VÃ©rifier les workflows (comptÃ©s dans la page)
DROP POLICY IF EXISTS "Admins can view all workflows" ON public.workflows;
CREATE POLICY "Admins can view all workflows" ON public.workflows
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id OR is_public = true);

-- 5. VÃ©rifier les case_studies (comptÃ©s dans la page)
DROP POLICY IF EXISTS "Admins can view all case_studies" ON public.case_studies;
CREATE POLICY "Admins can view all case_studies" ON public.case_studies
FOR SELECT
TO public
USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id);

-- File: recalculate_profile_counters.sql
-- Script pour recalculer (backfill) les compteurs de profil Ã  partir de l'historique profile_analytics
-- Ã€ exÃ©cuter dans le SQL Editor de Supabase
-- ATTENTION : Ceci va Ã©craser les valeurs actuelles des compteurs par le compte exact des Ã©vÃ©nements dans profile_analytics.

-- Mise Ã  jour massive des compteurs pour tous les profils
UPDATE public.profiles p
SET
    profile_views = (
        SELECT COUNT(*)
        FROM public.profile_analytics pa
        WHERE pa.profile_id = p.id AND pa.event_type = 'view'
    ),
    contact_clicks = (
        SELECT COUNT(*)
        FROM public.profile_analytics pa
        WHERE pa.profile_id = p.id AND pa.event_type = 'contact'
    ),
    cv_downloads = (
        SELECT COUNT(*)
        FROM public.profile_analytics pa
        WHERE pa.profile_id = p.id AND pa.event_type = 'cv_download'
    );

-- VÃ©rification des rÃ©sultats (Top 10)
SELECT 
    username, 
    full_name, 
    profile_views, 
    contact_clicks, 
    cv_downloads
FROM 
    public.profiles
ORDER BY 
    profile_views DESC
LIMIT 10;

-- File: update_schema.sql
-- Suppression de la colonne custom_domain (FonctionnalitÃ© retirÃ©e)
ALTER TABLE public.profiles 
DROP COLUMN IF EXISTS custom_domain;

-- Suppression de l'index associÃ©
DROP INDEX IF EXISTS idx_profiles_custom_domain;

-- VÃ©rification et ajout des colonnes de contact potentiellement manquantes (sÃ©curitÃ©)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS whatsapp_url TEXT,
ADD COLUMN IF NOT EXISTS calendly_url TEXT,
ADD COLUMN IF NOT EXISTS email TEXT;

-- File: update_workflows_schema.sql
-- Add workflow_json and n8n_url columns to workflows table
ALTER TABLE public.workflows
ADD COLUMN IF NOT EXISTS workflow_json JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS n8n_url TEXT DEFAULT NULL;

-- Comment on columns
COMMENT ON COLUMN public.workflows.workflow_json IS 'The raw JSON content of the n8n workflow';
COMMENT ON COLUMN public.workflows.n8n_url IS 'The public or cloud URL of the n8n workflow';

