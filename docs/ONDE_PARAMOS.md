# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 03/12/2026 |
| Commit | (atualizado após rebase) |

**O que ficou pronto:** WhatsApp no Financeiro com pré-preenchimento de competência/valor a partir do saldo em aberto do cronograma de mensalidades (somente SELECT + cálculo puro; não grava contribuição). Arquivos: `whatsapp-open-dues.ts`, `whatsapp-open-dues-api.ts`, `FinancialWhatsAppPanel.tsx` (+ MVP: `whatsapp-message.ts`, contacts, aba Financeiro, policy RLS).

## Banco

Policy `Financial can view brothers for contact` em `public.brothers` (já aplicada no remoto).

## Onde continuar

Validar no app: Financeiro → WhatsApp → selecionar irmão com mensalidade em aberto e conferir competência/valor sugeridos; editar e abrir wa.me. Depois: Admitir Otacilio e Luciano com data 14/11, se ainda pendente.

## Como ver isto de novo

```bash
npm run onde-paramos
```
