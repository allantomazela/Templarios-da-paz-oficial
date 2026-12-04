import { StudyPieceRichTextEditor } from '@/components/study/StudyPieceRichTextEditor'

interface StudyPieceEditorProps {
  content: string
  onChange: (content: string) => void
  disabled?: boolean
}

/** Editor formal de Estudos/Peças (TipTap ABNT — independente das Atas). */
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
      <StudyPieceRichTextEditor content={content} onChange={onChange} />
    </div>
  )
}
