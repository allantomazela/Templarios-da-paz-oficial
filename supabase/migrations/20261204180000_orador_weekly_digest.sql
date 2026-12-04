-- Digest semanal do Orador: notificação resumida + cron semanal + disparo manual.

CREATE TABLE IF NOT EXISTS public.orador_digest_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start DATE NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('cron', 'manual')),
  notified_count INTEGER NOT NULL DEFAULT 0,
  speeches_count INTEGER NOT NULL DEFAULT 0,
  laws_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  CONSTRAINT orador_digest_runs_week_unique UNIQUE (week_start)
);

COMMENT ON TABLE public.orador_digest_runs IS
  'Controle do resumo semanal do Orador (uma execução por semana ISO).';

ALTER TABLE public.orador_digest_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orador_digest_runs_select_managers" ON public.orador_digest_runs;
CREATE POLICY "orador_digest_runs_select_managers"
  ON public.orador_digest_runs
  FOR SELECT
  TO authenticated
  USING (public.can_manage_orador_content());

GRANT SELECT ON public.orador_digest_runs TO authenticated;

CREATE OR REPLACE FUNCTION public.send_orador_weekly_digest(
  p_source text DEFAULT 'manual',
  p_force boolean DEFAULT false
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_source text := lower(btrim(coalesce(p_source, 'manual')));
  v_week_start date := date_trunc('week', timezone('America/Sao_Paulo', now()))::date;
  v_since timestamptz := timezone('America/Sao_Paulo', now()) - interval '7 days';
  v_speeches_count integer := 0;
  v_laws_count integer := 0;
  v_notified integer := 0;
  v_speech_titles text;
  v_profile record;
  v_law_titles text;
  v_message text;
  v_parts text[];
BEGIN
  IF v_source NOT IN ('cron', 'manual') THEN
    v_source := 'manual';
  END IF;

  IF v_source = 'manual' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'É preciso estar autenticado para enviar o resumo.';
    END IF;
    IF NOT public.can_manage_orador_content() THEN
      RAISE EXCEPTION 'Somente gestores do Orador podem enviar o resumo semanal.';
    END IF;
  END IF;

  IF NOT p_force AND EXISTS (
    SELECT 1 FROM public.orador_digest_runs WHERE week_start = v_week_start
  ) THEN
    RETURN 0;
  END IF;

  SELECT count(*)::integer,
         string_agg(title, ' · ' ORDER BY published_at DESC NULLS LAST)
    INTO v_speeches_count, v_speech_titles
  FROM (
    SELECT title, published_at
    FROM public.orador_speeches
    WHERE status = 'published'
      AND coalesce(published_at, created_at) >= v_since
    ORDER BY published_at DESC NULLS LAST
    LIMIT 8
  ) s;

  SELECT count(*)::integer
    INTO v_laws_count
  FROM public.orador_laws
  WHERE status = 'published'
    AND coalesce(published_at, created_at) >= v_since;

  IF v_speeches_count = 0 AND v_laws_count = 0 THEN
    INSERT INTO public.orador_digest_runs (
      week_start, source, notified_count, speeches_count, laws_count, created_by
    ) VALUES (
      v_week_start, v_source, 0, 0, 0,
      CASE WHEN v_source = 'manual' THEN auth.uid() ELSE NULL END
    )
    ON CONFLICT (week_start) DO UPDATE
      SET source = EXCLUDED.source,
          notified_count = 0,
          speeches_count = 0,
          laws_count = 0,
          created_at = NOW(),
          created_by = EXCLUDED.created_by;
    RETURN 0;
  END IF;

  FOR v_profile IN
    SELECT
      p.id,
      COALESCE(
        (
          SELECT b.degree
          FROM public.brothers b
          WHERE b.profile_id = p.id
          ORDER BY b.updated_at DESC NULLS LAST
          LIMIT 1
        ),
        p.masonic_degree
      ) AS degree
    FROM public.profiles p
    WHERE p.status = 'approved'::public.user_status
  LOOP
    v_parts := ARRAY[]::text[];

    IF v_speeches_count > 0 THEN
      v_parts := array_append(
        v_parts,
        v_speeches_count::text || ' palavra(s)'
          || CASE
               WHEN v_speech_titles IS NOT NULL AND v_speech_titles <> ''
               THEN ': ' || left(v_speech_titles, 160)
               ELSE ''
             END
      );
    END IF;

    SELECT string_agg(title, ' · ' ORDER BY published_at DESC NULLS LAST)
      INTO v_law_titles
    FROM (
      SELECT ol.title, ol.published_at
      FROM public.orador_laws ol
      WHERE ol.status = 'published'
        AND coalesce(ol.published_at, ol.created_at) >= v_since
        AND public.masonic_degree_rank(v_profile.degree)
            >= public.masonic_degree_rank(ol.degree)
      ORDER BY ol.published_at DESC NULLS LAST
      LIMIT 6
    ) l;

    IF v_law_titles IS NOT NULL AND v_law_titles <> '' THEN
      v_parts := array_append(
        v_parts,
        'norma(s) no seu grau: ' || left(v_law_titles, 160)
      );
    END IF;

    IF coalesce(array_length(v_parts, 1), 0) = 0 THEN
      CONTINUE;
    END IF;

    v_message := 'Resumo semanal do Orador — '
      || array_to_string(v_parts, ' | ');

    INSERT INTO public.notifications (profile_id, title, message, link)
    VALUES (
      v_profile.id,
      'Resumo semanal do Orador',
      left(v_message, 1000),
      '/dashboard/orador'
    );

    v_notified := v_notified + 1;
  END LOOP;

  INSERT INTO public.orador_digest_runs (
    week_start, source, notified_count, speeches_count, laws_count, created_by
  ) VALUES (
    v_week_start,
    v_source,
    v_notified,
    v_speeches_count,
    v_laws_count,
    CASE WHEN v_source = 'manual' THEN auth.uid() ELSE NULL END
  )
  ON CONFLICT (week_start) DO UPDATE
    SET source = EXCLUDED.source,
        notified_count = EXCLUDED.notified_count,
        speeches_count = EXCLUDED.speeches_count,
        laws_count = EXCLUDED.laws_count,
        created_at = NOW(),
        created_by = EXCLUDED.created_by;

  RETURN v_notified;
END;
$$;

COMMENT ON FUNCTION public.send_orador_weekly_digest(text, boolean) IS
  'Envia resumo semanal do Orador (últimos 7 dias). Cron ou gestor; p_force reenvia na mesma semana.';

REVOKE ALL ON FUNCTION public.send_orador_weekly_digest(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.send_orador_weekly_digest(text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.send_orador_weekly_digest(text, boolean) TO service_role;

-- Segunda-feira 12:00 UTC ≈ 9h BRT
DO $$
DECLARE
  v_job_id BIGINT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE WARNING 'orador-weekly-digest: pg_cron não disponível';
    RETURN;
  END IF;

  SELECT jobid INTO v_job_id
  FROM cron.job
  WHERE jobname = 'orador-weekly-digest'
  LIMIT 1;

  IF v_job_id IS NOT NULL THEN
    PERFORM cron.unschedule(v_job_id);
  END IF;

  PERFORM cron.schedule(
    'orador-weekly-digest',
    '0 12 * * 1',
    $cron$SELECT public.send_orador_weekly_digest('cron', false)$cron$
  );
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'orador-weekly-digest cron not scheduled: %', SQLERRM;
END;
$$;
