-- Permite à coordenação de estudos enviar PDF da peça em site-assets/library/
-- sem liberar upload amplo nem alterar políticas de outros prefixos.

DROP POLICY IF EXISTS "Study coordinators upload library pdfs" ON storage.objects;
CREATE POLICY "Study coordinators upload library pdfs"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'site-assets'
    AND (storage.foldername(name))[1] = 'library'
    AND public.can_coordinate_study_pieces()
  );
