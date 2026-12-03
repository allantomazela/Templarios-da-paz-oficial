-- Leitura de brothers para contato (WhatsApp) por quem gerencia o financeiro.
-- Não altera escritas; secretaria continua responsável pelo cadastro.

DROP POLICY IF EXISTS "Financial can view brothers for contact" ON public.brothers;
CREATE POLICY "Financial can view brothers for contact"
  ON public.brothers
  FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin_or_editor())
    OR (SELECT public.has_module_permission((SELECT auth.uid()), 'financial'))
  );

COMMENT ON POLICY "Financial can view brothers for contact" ON public.brothers IS
  'Permite ao Tesoureiro/admin ler cadastro de irmãos para contato (ex.: WhatsApp).';
