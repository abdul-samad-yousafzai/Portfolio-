-- Refuse to apply the admin-only constraint if any editor/non-admin rows exist.
DO $$
DECLARE
  role_constraint record;
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE role IS DISTINCT FROM 'admin'
  ) THEN
    RAISE EXCEPTION
      'admin_users contains a non-admin role; inspect and back up the rows before migration';
  END IF;

  FOR role_constraint IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.admin_users'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%role%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.admin_users DROP CONSTRAINT %I',
      role_constraint.conname
    );
  END LOOP;

  ALTER TABLE public.admin_users
    ADD CONSTRAINT admin_users_role_check CHECK (role = 'admin');
END
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Preserve public contact-form inserts, but remove anonymous CMS write privileges.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE
  public.profiles, public.publications, public.research_interests, public.projects,
  public.experiences, public.education, public.courses, public.certificates,
  public.events, public.social_links, public.skills, public.achievements,
  public.admin_users, public.site_settings
FROM anon, PUBLIC;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.contact_messages FROM anon, PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE storage.objects FROM anon, PUBLIC;
