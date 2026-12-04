-- Módulo Orador: Palavra do Orador + Leis e Decretos.
-- Leitura: autenticados (publicados); gestores veem rascunhos.
-- Gestão: Orador, Secretário, VM (*), admin/editor.
-- Filtro por grau de leis/decretos é feito no cliente (padrão Biblioteca).

CREATE TABLE IF NOT EXISTS public.orador_speeches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body_html TEXT NOT NULL DEFAULT '',
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orador_speeches_status_published
  ON public.orador_speeches(status, published_at DESC NULLS LAST, created_at DESC);

COMMENT ON TABLE public.orador_speeches IS
  'Palavra do Orador: rascunho/publicado; gestores CRUD; irmãos leem publicados.';

CREATE TABLE IF NOT EXISTS public.orador_laws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'lei'
    CHECK (category IN ('lei', 'decreto', 'outro')),
  degree TEXT NOT NULL
    CHECK (degree IN ('Aprendiz', 'Companheiro', 'Mestre')),
  body_html TEXT,
  file_url TEXT,
  file_name TEXT,
  file_size BIGINT,
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT orador_laws_content_required CHECK (
    (body_html IS NOT NULL AND btrim(body_html) <> '' AND btrim(body_html) <> '<p></p>')
    OR (file_url IS NOT NULL AND btrim(file_url) <> '')
  )
);

CREATE INDEX IF NOT EXISTS idx_orador_laws_status_degree
  ON public.orador_laws(status, degree, published_at DESC NULLS LAST);

COMMENT ON TABLE public.orador_laws IS
  'Leis e decretos do Orador: texto e/ou PDF; grau filtrado no cliente.';

CREATE OR REPLACE FUNCTION public.update_orador_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orador_speeches_updated_at ON public.orador_speeches;
CREATE TRIGGER trg_orador_speeches_updated_at
  BEFORE UPDATE ON public.orador_speeches
  FOR EACH ROW
  EXECUTE FUNCTION public.update_orador_updated_at();

DROP TRIGGER IF EXISTS trg_orador_laws_updated_at ON public.orador_laws;
CREATE TRIGGER trg_orador_laws_updated_at
  BEFORE UPDATE ON public.orador_laws
  FOR EACH ROW
  EXECUTE FUNCTION public.update_orador_updated_at();

-- Permissões por cargo: incluir módulo 'orador'
CREATE OR REPLACE FUNCTION public.has_module_permission(
  p_user_id uuid,
  p_module text
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_position public.lodge_position_type;
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id AND email = 'allantomazela@gmail.com'
  ) THEN
    RETURN TRUE;
  END IF;

  v_position := public.get_user_current_position(p_user_id);

  IF v_position IS NULL THEN
    RETURN FALSE;
  END IF;

  IF v_position = 'veneravel_mestre' THEN
    RETURN TRUE;
  END IF;

  CASE v_position
    WHEN 'secretario' THEN
      RETURN p_module IN ('secretariat', 'agenda', 'library', 'agape', 'temple_sales', 'orador');
    WHEN 'chanceler' THEN
      RETURN p_module IN ('chancellor', 'agenda', 'agape', 'temple_sales');
    WHEN 'tesoureiro' THEN
      RETURN p_module IN ('financial', 'agape', 'temple_sales');
    WHEN 'orador' THEN
      RETURN p_module IN ('reports', 'agape', 'orador');
    WHEN 'mestre_banquete' THEN
      RETURN p_module IN ('agape', 'temple_sales');
    WHEN 'hospitaleiro' THEN
      RETURN p_module = 'temple_sales';
    ELSE
      RETURN FALSE;
  END CASE;
END;
$$;

COMMENT ON FUNCTION public.has_module_permission(uuid, text) IS
  'Permissões por cargo. Inclui módulo orador para Orador e Secretário.';

CREATE OR REPLACE FUNCTION public.can_manage_orador_content()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF public.is_master_admin_email() THEN
    RETURN TRUE;
  END IF;
  IF public.is_admin_or_editor() THEN
    RETURN TRUE;
  END IF;
  RETURN public.has_module_permission(auth.uid(), 'orador')
    OR public.has_active_position(auth.uid(), 'orador')
    OR public.has_active_position(auth.uid(), 'secretario')
    OR public.has_active_position(auth.uid(), 'veneravel_mestre');
END;
$$;

COMMENT ON FUNCTION public.can_manage_orador_content() IS
  'Orador, Secretário, VM, admin/editor ou master admin.';

ALTER TABLE public.orador_speeches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orador_laws ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orador_speeches_select" ON public.orador_speeches;
CREATE POLICY "orador_speeches_select"
  ON public.orador_speeches
  FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR public.can_manage_orador_content()
  );

DROP POLICY IF EXISTS "orador_speeches_insert" ON public.orador_speeches;
CREATE POLICY "orador_speeches_insert"
  ON public.orador_speeches
  FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_orador_content());

DROP POLICY IF EXISTS "orador_speeches_update" ON public.orador_speeches;
CREATE POLICY "orador_speeches_update"
  ON public.orador_speeches
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_orador_content())
  WITH CHECK (public.can_manage_orador_content());

DROP POLICY IF EXISTS "orador_speeches_delete" ON public.orador_speeches;
CREATE POLICY "orador_speeches_delete"
  ON public.orador_speeches
  FOR DELETE
  TO authenticated
  USING (public.can_manage_orador_content());

DROP POLICY IF EXISTS "orador_laws_select" ON public.orador_laws;
CREATE POLICY "orador_laws_select"
  ON public.orador_laws
  FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR public.can_manage_orador_content()
  );

DROP POLICY IF EXISTS "orador_laws_insert" ON public.orador_laws;
CREATE POLICY "orador_laws_insert"
  ON public.orador_laws
  FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_orador_content());

DROP POLICY IF EXISTS "orador_laws_update" ON public.orador_laws;
CREATE POLICY "orador_laws_update"
  ON public.orador_laws
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_orador_content())
  WITH CHECK (public.can_manage_orador_content());

DROP POLICY IF EXISTS "orador_laws_delete" ON public.orador_laws;
CREATE POLICY "orador_laws_delete"
  ON public.orador_laws
  FOR DELETE
  TO authenticated
  USING (public.can_manage_orador_content());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.orador_speeches TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orador_laws TO authenticated;
