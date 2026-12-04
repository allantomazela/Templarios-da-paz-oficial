# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 04/12/2026 |
| Commit | alteração local ainda não commitada |

**O que ficou pronto:** e-mail do digest semanal do Orador via Resend (`run-orador-digest` + `queue_orador_digest_emails`); o botão Enviar resumo dispara notificação in-app e fila de e-mails.

**Arquivos:** `run-orador-digest/`, `20261204190000_orador_digest_email_queue.sql`, `OradorDigestPanel.tsx`.

## Banco

Migration `20261204190000_orador_digest_email_queue.sql` aplicada; edge function `run-orador-digest` publicada (`verify_jwt=false`).

## Onde continuar

Validar “Enviar resumo” / “Reenviar” e conferir e-mail + Minhas Mensagens. Commit/push quando pedir (há várias alterações locais do módulo Orador).

## Como ver isto de novo

```bash
npm run onde-paramos
```
