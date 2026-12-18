# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 18/12/2026 |
| Commit | alteração local ainda não commitada |

**O que ficou pronto:** correção da impressão do Fechamento Anual GOB. A pré-visualização saía em branco porque o CSS de impressão escondia o conteúdo sem o identificador do dossiê. O dossiê e o anexo interno agora entram na lista de impressão e usam o mesmo estilo visível dos demais relatórios financeiros.

**Arquivos:** `GobAnnualClosingReport.tsx`, `main.css`.

## Banco

Sem mudança de banco.

## Onde continuar

Atualizar o servidor e imprimir de novo Financeiro → Relatório → Fechamento Anual GOB. Conferir se a pré-visualização mostra o dossiê completo.

## Como ver isto de novo

```bash
npm run onde-paramos
```
