# Onde paramos

Arquivo de continuidade. Leia isto no início de uma sessão e atualize ao terminar uma mudança pedida.

`ESTADO_ATUAL.md` descreve uma fase antiga do projeto. Este arquivo é a referência de onde o trabalho parou.

## Última mudança concluída

| Campo | Valor |
|-------|--------|
| Data | 03/12/2026 |
| Commit | alteração local ainda não commitada |

**O que ficou pronto:** módulo **Estudos / Peças** (`/dashboard/estudos`): papel timbrado multipágina (logo Loja + esquadro/compasso + GOB), editor TipTap (reuso das atas), PDF/impressão, rascunhos privados por autor, coordenação (VM/Secretário/1º/2º Vigilante) comenta/aprova e publica na Biblioteca via RPC (sem abrir INSERT geral). Migrations aplicadas: `lodge_study_pieces`, `study_pieces_library_storage`. Asset: `public/gob-logo.png`.

## Banco

Tabelas `lodge_study_pieces` + `lodge_study_piece_comments` com RLS; funções `can_coordinate_study_pieces` e `publish_study_piece_to_library`; policy de storage `library/` para coordenação.

## Onde continuar

Validar no app: criar peça → PDF → enviar à coordenação → aprovar → publicar na Biblioteca com grau. Commit/push quando pedir. Prancha e Biblioteca existentes não foram alteradas além do RPC de publicação.

## Como ver isto de novo

```bash
npm run onde-paramos
```
