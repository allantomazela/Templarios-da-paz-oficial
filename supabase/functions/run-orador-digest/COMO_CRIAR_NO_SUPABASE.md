# Edge Function: run-orador-digest

Envia **e-mails** do resumo semanal do Orador (últimos 7 dias), com leis filtradas por grau. As notificações in-app continuam sendo criadas pela RPC `send_orador_weekly_digest`.

## Disparo

| Origem | Como |
| --- | --- |
| Automático / manual no painel | RPC chama `queue_orador_digest_emails()` → `pg_net` → esta função |
| Cron semanal | `send_orador_weekly_digest('cron')` (segunda ~9h BRT) |

## Deploy

```bash
npx supabase functions deploy run-orador-digest --project-ref hxncevpbwcearzxrstzj --no-verify-jwt
```

`verify_jwt` desligado: autenticação por `Authorization: Bearer <service_role_key>` dentro da função.

## Secrets

Mesmos do restante do projeto: `RESEND_API_KEY`, `EMAIL_FROM`, e no Vault do banco `service_role_key` para o `pg_net`.
