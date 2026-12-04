# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 04/12/2026 |
| Commit | `7e3742d` |

**O que ficou pronto:** correção de tipagem no `OradorDigestPanel` (`useState<Awaited<...>>`) que quebrava o `tsc` no CI.

**Arquivos:** `OradorDigestPanel.tsx`.

## Banco

Sem mudança de banco nesta correção.

## Onde continuar

Validar CI verde e o envio do resumo semanal do Orador.

## Como ver isto de novo

```bash
npm run onde-paramos
```
