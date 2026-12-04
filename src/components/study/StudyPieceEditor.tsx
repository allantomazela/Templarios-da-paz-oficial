import { RichTextEditor } from '@/components/minutes/RichTextEditor'

interface StudyPieceEditorProps {
  content: string
  onChange: (content: string) => void
  disabled?: boolean
}

/** Reutiliza o TipTap das atas — sem alterar o módulo de Atas. */
export function StudyPieceEditor({
  content,
  onChange,
  disabled = false,
}: StudyPieceEditorProps) {
  return (
    <div
      className={disabled ? 'pointer-events-none opacity-70' : undefined}
      aria-disabled={disabled}
    >
      <RichTextEditor
        content={content}
        onChange={onChange}
        placeholder="Escreva a peça em prosa contínua. Na pré-visualização o texto segue ABNT (Times 12pt, justificado, recuo de parágrafo)."
      />
    </div>
  )
}
