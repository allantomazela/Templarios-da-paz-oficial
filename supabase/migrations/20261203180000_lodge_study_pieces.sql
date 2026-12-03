-- Estudos/Peças: trabalhos de apresentação no templo.
-- Autor vê/edita só os próprios (rascunho/rejeitado).
-- Coordenação (VM, Secretário, 1º e 2º Vigilante) + admin/editor: vê, comenta, aprova e publica na Biblioteca.
-- Não altera tabelas existentes além de INSERT em library_items via RPC SECURITY DEFINER.

CREATE TABLE IF NOT EXISTS public.lodge_study_pieces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  title TEXT NOT NULL,
  body_html TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'approved', 'rejected', 'published', 'archived')),
  target_degree TEXT
    CHECK (target_degree IS NULL OR target_degree IN ('Aprendiz', 'Companheiro', 'Mestre')),
  submitted_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  published_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  library_item_id UUID REFERENCES public.library_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lodge_study_pieces_author_id
  ON public.lodge_study_pieces(author_id);
CREATE INDEX IF NOT EXISTS idx_lodge_study_pieces_status
  ON public.lodge_study_pieces(status, updated_at DESC);

COMMENT ON TABLE public.lodge_study_pieces IS
  'Peças de estudo: privadas do autor; coordenação comenta/aprova/publica na biblioteca.';

CREATE TABLE IF NOT EXISTS public.lodge_study_piece_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  piece_id UUID NOT NULL REFERENCES public.lodge_study_pieces(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lodge_study_piece_comments_piece
  ON public.lodge_study_piece_comments(piece_id, created_at ASC);

CREATE OR REPLACE FUNCTION public.can_coordinate_study_pieces()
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
  RETURN public.has_active_position(auth.uid(), 'veneravel_mestre')
    OR public.has_active_position(auth.uid(), 'secretario')
    OR public.has_active_position(auth.uid(), 'primeiro_vigilante')
    OR public.has_active_position(auth.uid(), 'segundo_vigilante');
END;
$$;

COMMENT ON FUNCTION public.can_coordinate_study_pieces() IS
  'VM, Secretário, 1º/2º Vigilante, admin/editor ou master admin.';

CREATE OR REPLACE FUNCTION public.update_lodge_study_pieces_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lodge_study_pieces_updated_at ON public.lodge_study_pieces;
CREATE TRIGGER trg_lodge_study_pieces_updated_at
  BEFORE UPDATE ON public.lodge_study_pieces
  FOR EACH ROW
  EXECUTE FUNCTION public.update_lodge_study_pieces_updated_at();

ALTER TABLE public.lodge_study_pieces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lodge_study_piece_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lodge_study_pieces_select" ON public.lodge_study_pieces;
CREATE POLICY "lodge_study_pieces_select"
  ON public.lodge_study_pieces
  FOR SELECT
  TO authenticated
  USING (
    author_id = (SELECT auth.uid())
    OR public.can_coordinate_study_pieces()
  );

DROP POLICY IF EXISTS "lodge_study_pieces_insert" ON public.lodge_study_pieces;
CREATE POLICY "lodge_study_pieces_insert"
  ON public.lodge_study_pieces
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "lodge_study_pieces_update" ON public.lodge_study_pieces;
CREATE POLICY "lodge_study_pieces_update"
  ON public.lodge_study_pieces
  FOR UPDATE
  TO authenticated
  USING (
    (author_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected'))
    OR public.can_coordinate_study_pieces()
  )
  WITH CHECK (
    (author_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected', 'submitted'))
    OR public.can_coordinate_study_pieces()
  );

DROP POLICY IF EXISTS "lodge_study_pieces_delete" ON public.lodge_study_pieces;
CREATE POLICY "lodge_study_pieces_delete"
  ON public.lodge_study_pieces
  FOR DELETE
  TO authenticated
  USING (
    author_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')
  );

DROP POLICY IF EXISTS "lodge_study_piece_comments_select" ON public.lodge_study_piece_comments;
CREATE POLICY "lodge_study_piece_comments_select"
  ON public.lodge_study_piece_comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lodge_study_pieces p
      WHERE p.id = piece_id
        AND (
          p.author_id = (SELECT auth.uid())
          OR public.can_coordinate_study_pieces()
        )
    )
  );

DROP POLICY IF EXISTS "lodge_study_piece_comments_insert" ON public.lodge_study_piece_comments;
CREATE POLICY "lodge_study_piece_comments_insert"
  ON public.lodge_study_piece_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    author_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.lodge_study_pieces p
      WHERE p.id = piece_id
        AND (
          p.author_id = (SELECT auth.uid())
          OR public.can_coordinate_study_pieces()
        )
    )
  );

DROP POLICY IF EXISTS "lodge_study_piece_comments_delete" ON public.lodge_study_piece_comments;
CREATE POLICY "lodge_study_piece_comments_delete"
  ON public.lodge_study_piece_comments
  FOR DELETE
  TO authenticated
  USING (
    author_id = (SELECT auth.uid())
    OR public.can_coordinate_study_pieces()
  );

-- Publicação na Biblioteca sem abrir INSERT geral de library_items.
CREATE OR REPLACE FUNCTION public.publish_study_piece_to_library(
  p_piece_id UUID,
  p_title TEXT,
  p_degree TEXT,
  p_file_url TEXT,
  p_file_name TEXT DEFAULT NULL,
  p_file_size INTEGER DEFAULT NULL
)
RETURNS public.lodge_study_pieces
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.lodge_study_pieces;
  v_library_id UUID;
BEGIN
  IF NOT public.can_coordinate_study_pieces() THEN
    RAISE EXCEPTION 'Somente a coordenação pode publicar na Biblioteca.';
  END IF;

  IF p_degree IS NULL OR p_degree NOT IN ('Aprendiz', 'Companheiro', 'Mestre') THEN
    RAISE EXCEPTION 'Informe o grau de acesso da peça (Aprendiz, Companheiro ou Mestre).';
  END IF;

  IF coalesce(trim(p_file_url), '') = '' THEN
    RAISE EXCEPTION 'Arquivo PDF obrigatório para publicar na Biblioteca.';
  END IF;

  SELECT * INTO v_row
  FROM public.lodge_study_pieces
  WHERE id = p_piece_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Peça não encontrada.';
  END IF;

  IF v_row.status = 'published' AND v_row.library_item_id IS NOT NULL THEN
    RAISE EXCEPTION 'Esta peça já foi publicada na Biblioteca.';
  END IF;

  IF v_row.status NOT IN ('approved', 'submitted') THEN
    RAISE EXCEPTION 'Aprove a peça antes de publicar na Biblioteca.';
  END IF;

  INSERT INTO public.library_items (
    title,
    type,
    degree,
    file_url,
    file_name,
    file_size,
    added_at,
    uploaded_by
  ) VALUES (
    coalesce(nullif(trim(p_title), ''), v_row.title),
    'PDF',
    p_degree,
    p_file_url,
    p_file_name,
    p_file_size,
    CURRENT_DATE,
    auth.uid()
  )
  RETURNING id INTO v_library_id;

  UPDATE public.lodge_study_pieces
  SET
    status = 'published',
    target_degree = p_degree,
    approved_at = COALESCE(approved_at, NOW()),
    approved_by = COALESCE(approved_by, auth.uid()),
    published_at = NOW(),
    published_by = auth.uid(),
    library_item_id = v_library_id
  WHERE id = p_piece_id
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.publish_study_piece_to_library(UUID, TEXT, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.publish_study_piece_to_library(UUID, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lodge_study_pieces TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.lodge_study_piece_comments TO authenticated;
