-- Orador: RLS por grau em leis/decretos + notificações ao publicar.

CREATE OR REPLACE FUNCTION public.current_user_masonic_degree()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (
      SELECT b.degree
      FROM public.brothers b
      WHERE b.profile_id = auth.uid()
      ORDER BY b.updated_at DESC NULLS LAST
      LIMIT 1
    ),
    (
      SELECT p.masonic_degree
      FROM public.profiles p
      WHERE p.id = auth.uid()
    )
  );
$$;

COMMENT ON FUNCTION public.current_user_masonic_degree() IS
  'Grau efetivo do usuário autenticado (brothers.degree ou profiles.masonic_degree).';

CREATE OR REPLACE FUNCTION public.can_access_orador_law_degree(p_law_degree text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.can_manage_orador_content()
    OR public.masonic_degree_rank(public.current_user_masonic_degree())
       >= public.masonic_degree_rank(p_law_degree);
$$;

COMMENT ON FUNCTION public.can_access_orador_law_degree(text) IS
  'Gestores veem qualquer grau; demais só se o grau efetivo for >= ao da norma.';

DROP POLICY IF EXISTS "orador_laws_select" ON public.orador_laws;
CREATE POLICY "orador_laws_select"
  ON public.orador_laws
  FOR SELECT
  TO authenticated
  USING (
    (
      status = 'published'
      AND public.can_access_orador_law_degree(degree)
    )
    OR public.can_manage_orador_content()
  );

-- Notifica irmãos aprovados quando a Palavra do Orador é publicada.
CREATE OR REPLACE FUNCTION public.notify_on_orador_speech_published()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM 'published' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND OLD.status IS NOT DISTINCT FROM 'published' THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (profile_id, title, message, link)
  SELECT
    p.id,
    'Nova Palavra do Orador',
    'Foi publicada: ' || left(btrim(NEW.title), 120),
    '/dashboard/orador'
  FROM public.profiles p
  WHERE p.status = 'approved'::public.user_status
    AND p.id IS DISTINCT FROM NEW.author_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orador_speech_published_notify ON public.orador_speeches;
CREATE TRIGGER trg_orador_speech_published_notify
  AFTER INSERT OR UPDATE OF status, title
  ON public.orador_speeches
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_orador_speech_published();

-- Notifica irmãos com grau suficiente quando lei/decreto é publicado.
CREATE OR REPLACE FUNCTION public.notify_on_orador_law_published()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM 'published' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND OLD.status IS NOT DISTINCT FROM 'published' THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (profile_id, title, message, link)
  SELECT DISTINCT
    p.id,
    'Nova norma do Orador',
    'Foi publicada: ' || left(btrim(NEW.title), 120),
    '/dashboard/orador'
  FROM public.profiles p
  LEFT JOIN LATERAL (
    SELECT b.degree
    FROM public.brothers b
    WHERE b.profile_id = p.id
    ORDER BY b.updated_at DESC NULLS LAST
    LIMIT 1
  ) b ON TRUE
  WHERE p.status = 'approved'::public.user_status
    AND p.id IS DISTINCT FROM NEW.uploaded_by
    AND public.masonic_degree_rank(COALESCE(b.degree, p.masonic_degree))
        >= public.masonic_degree_rank(NEW.degree);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orador_law_published_notify ON public.orador_laws;
CREATE TRIGGER trg_orador_law_published_notify
  AFTER INSERT OR UPDATE OF status, title, degree
  ON public.orador_laws
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_orador_law_published();

GRANT EXECUTE ON FUNCTION public.current_user_masonic_degree() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_orador_law_degree(text) TO authenticated;
