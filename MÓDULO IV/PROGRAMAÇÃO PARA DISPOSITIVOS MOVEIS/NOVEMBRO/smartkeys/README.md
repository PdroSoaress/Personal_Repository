# SmartKeys · Controle de Chaves — IFPI Campus Pedro II

App Android (React Native + Expo, JavaScript) com SQLite local, conferência por QR Code, autenticação por matrícula/senha e relatório PDF para o setor de TI.

## Instalação
```bash
npm install
npx expo install --fix        # alinha as versões ao SDK do Expo instalado
npx expo start --android      # requer dev build ou Expo Go com SDK compatível
```
Gerar APK: `npm i -g eas-cli && eas login && eas build -p android --profile preview`

## Dados fictícios (criados no 1º uso)
| Matrícula | Nome | Perfil | Senha |
|---|---|---|---|
| 9000001 | Carlos Eduardo (TI) | TI | 123456 |
| 2023001 | Maria das Graças Oliveira | Servidor | 123456 |
| 2023002 | João Pedro Almeida | Servidor | 123456 |

Chaves: 001, 015, 021, 030, 042. Os QR Codes são gerados em **Admin > Chaves e QR Codes** (ver ou imprimir todos).

## Estrutura
- `src/db/database.js` — schema, FKs, CHECKs, triggers que impedem UPDATE/DELETE no histórico, seed.
- `src/services/` — `keys.js` (regras de negócio/transações), `crypto.js` (hash com salt), `report.js` (PDF/QR), `backup.js`.
- `src/screens/` — Quadro, Operação (QR → credenciais → confirmação) e telas administrativas (TI).

## DER
```
servidores 1 ──< chaves.responsavel_atual_id
servidores 1 ──< movimentacoes.servidor_executor_id
chaves     1 ──< movimentacoes.chave_id
movimentacoes (RETIRADA) 1 ──0..1 movimentacoes (DEVOLUCAO).retirada_id   (auto-relacionamento)
```
- **servidores**: id, matricula (UNIQUE), nome_completo, email, telefone, senha_hash (salt:hash), perfil (SERVIDOR/TI), ativo
- **chaves**: id, numero (UNIQUE), setor_laboratorio, qr_code (UNIQUE), status, responsavel_atual_id (FK), ativo
- **movimentacoes**: id, chave_id (FK), tipo, servidor_executor_id (FK), retirada_id (FK p/ a retirada), data_hora (ISO UTC). Índice único garante uma devolução por retirada.

## Backup / restauração
Admin > "Backup do banco" exporta o arquivo `.db` (compartilhar/salvar). "Restaurar backup" substitui o banco por um arquivo escolhido (com rollback se for inválido).
