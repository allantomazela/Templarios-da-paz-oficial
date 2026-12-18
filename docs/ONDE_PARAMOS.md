# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 18/12/2026 |
| Commit | alteração local ainda não commitada |

**O que ficou pronto:** manutenção do Fechamento Anual GOB. O PDF oficial mostra caixa, quitações e cronograma de mensalidades. A carga de dados saiu da tela para `useGobAnnualClosingData`. Há um anexo interno da Tesouraria, com nomes, separado do dossiê da Secretaria/GOB.

**Arquivos:** `GobAnnualClosingReport.tsx`, `GobAnnualClosingDocument.tsx`, `GobAnnualClosingAnnexDocument.tsx`, `use-gob-annual-closing-data.ts`, `gob-annual-closing-annex.ts`.

## Banco

Sem mudança de banco.

## Onde continuar

Entrar no sistema, abrir Financeiro → Relatórios → Fechamento Anual GOB 2026, conferir os três totais de mensalidade e o anexo interno com a planilha do contador (jan–mai ainda fora da tesouraria digital). Imprimir o dossiê GOB sem o anexo.

## Como ver isto de novo

```bash
npm run onde-paramos
```
