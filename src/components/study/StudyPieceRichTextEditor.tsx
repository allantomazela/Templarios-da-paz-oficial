import { useEffect } from 'react'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import { Button } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import { Separator } from '@/components/ui/separator'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo,
  Underline as UnderlineIcon,
  Undo,
} from 'lucide-react'

interface StudyPieceRichTextEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
}

function StudyPieceEditorToolbar({ editor }: { editor: Editor }) {
  return (
    <div className="study-piece-editor-toolbar border-b p-2 flex flex-wrap items-center gap-1 bg-muted/40">
      <Toggle
        pressed={editor.isActive('bold')}
        onPressedChange={() => editor.chain().focus().toggleBold().run()}
        size="sm"
        aria-label="Negrito"
        title="Negrito"
      >
        <Bold className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive('italic')}
        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        size="sm"
        aria-label="Itálico"
        title="Itálico"
      >
        <Italic className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive('underline')}
        onPressedChange={() => editor.chain().focus().toggleUnderline().run()}
        size="sm"
        aria-label="Sublinhado"
        title="Sublinhado"
      >
        <UnderlineIcon className="h-4 w-4" />
      </Toggle>

      <Separator orientation="vertical" className="h-6 mx-1" />

      <Toggle
        pressed={editor.isActive('heading', { level: 2 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
        size="sm"
        aria-label="Seção"
        title="Seção (título de seção)"
      >
        <Heading2 className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive('heading', { level: 3 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 3 }).run()
        }
        size="sm"
        aria-label="Subseção"
        title="Subseção"
      >
        <Heading3 className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive('blockquote')}
        onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
        size="sm"
        aria-label="Citação longa"
        title="Citação longa (ABNT)"
      >
        <Quote className="h-4 w-4" />
      </Toggle>

      <Separator orientation="vertical" className="h-6 mx-1" />

      <Toggle
        pressed={editor.isActive('bulletList')}
        onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
        size="sm"
        aria-label="Lista com marcadores"
        title="Lista"
      >
        <List className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive('orderedList')}
        onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
        size="sm"
        aria-label="Lista numerada"
        title="Lista numerada"
      >
        <ListOrdered className="h-4 w-4" />
      </Toggle>

      <Separator orientation="vertical" className="h-6 mx-1" />

      <Toggle
        pressed={editor.isActive({ textAlign: 'justify' })}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign('justify').run()
        }
        size="sm"
        aria-label="Justificar"
        title="Justificar (ABNT)"
      >
        <AlignJustify className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive({ textAlign: 'left' })}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign('left').run()
        }
        size="sm"
        aria-label="Alinhar à esquerda"
        title="À esquerda"
      >
        <AlignLeft className="h-4 w-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive({ textAlign: 'center' })}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign('center').run()
        }
        size="sm"
        aria-label="Centralizar"
        title="Centralizar"
      >
        <AlignCenter className="h-4 w-4" />
      </Toggle>

      <Separator orientation="vertical" className="h-6 mx-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        aria-label="Desfazer"
        title="Desfazer"
      >
        <Undo className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        aria-label="Refazer"
        title="Refazer"
      >
        <Redo className="h-4 w-4" />
      </Button>
    </div>
  )
}

/**
 * Editor TipTap dedicado a Estudos/Peças.
 * Tipografia ABNT na área de escrita; não altera o RichTextEditor das Atas.
 */
export function StudyPieceRichTextEditor({
  content,
  onChange,
  placeholder = 'Escreva a peça em prosa contínua, parágrafo a parágrafo…',
}: StudyPieceRichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // Peças formais: sem código / HR de ata.
        code: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
        defaultAlignment: 'justify',
      }),
    ],
    content,
    onUpdate: ({ editor: current }) => {
      if (current.isDestroyed) return
      try {
        onChange(current.getHTML())
      } catch {
        // Schema destruído no unmount (Strict Mode).
      }
    },
    editorProps: {
      attributes: {
        class: 'study-piece-editor-content focus:outline-none',
      },
    },
  })

  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    try {
      if (content !== editor.getHTML()) {
        editor.commands.setContent(content)
      }
    } catch {
      // Schema destruído no unmount.
    }
  }, [content, editor])

  if (!editor || editor.isDestroyed) {
    return null
  }

  return (
    <div className="study-piece-editor border rounded-md overflow-hidden bg-background">
      <StudyPieceEditorToolbar editor={editor} />
      <p className="study-piece-editor-hint px-3 py-1.5 text-xs text-muted-foreground border-b bg-muted/20">
        Formatação ABNT na folha timbrada: Times 12pt, entrelinha 1,5,
        justificado e recuo de 1,25 cm. Use seções e citação longa quando
        necessário.
      </p>
      <div className="study-piece-editor-scroll min-h-[420px] max-h-[640px] overflow-y-auto bg-[#fbf8f1]">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
