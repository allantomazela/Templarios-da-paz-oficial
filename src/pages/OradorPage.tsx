import { Scale } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCanManageOrador } from '@/hooks/use-can-manage-orador'
import { OradorSpeechesPanel } from '@/components/orador/OradorSpeechesPanel'
import { OradorLawsPanel } from '@/components/orador/OradorLawsPanel'
import { OradorDigestPanel } from '@/components/orador/OradorDigestPanel'

export default function OradorPage() {
  const canManage = useCanManageOrador()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
          <Scale className="h-8 w-8" />
          Orador
        </h2>
        <p className="text-muted-foreground">
          Palavra do Orador, leis e decretos da Loja.
          {canManage
            ? ' Você pode criar rascunhos e publicar conteúdos.'
            : ' Conteúdo publicado disponível conforme o seu grau.'}
        </p>
      </div>

      {canManage ? <OradorDigestPanel /> : null}

      <Tabs defaultValue="palavra" className="space-y-4">
        <TabsList className="flex h-auto flex-wrap gap-1">
          <TabsTrigger value="palavra">Palavra do Orador</TabsTrigger>
          <TabsTrigger value="leis">Leis e Decretos</TabsTrigger>
        </TabsList>
        <TabsContent value="palavra">
          <OradorSpeechesPanel canManage={canManage} />
        </TabsContent>
        <TabsContent value="leis">
          <OradorLawsPanel canManage={canManage} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
