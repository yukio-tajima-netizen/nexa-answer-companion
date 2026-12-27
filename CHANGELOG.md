# CHANGELOG — Assistente Nexa

## 2026-12-27 — Entrega final
- Vídeo pitch gravado (2min33s) e publicado no Google Drive.
- Repositório público; cópias antigas removidas (atualizacao-docs/ e TESTES.md da raiz).
- REQUISITOS, CONTINUIDADE e DECISOES atualizados para o estado final.

## 2026-12-12 — Evidências e correções na documentação
- docs/EVIDENCIAS.md e docs/evidencias/ com 7 telas capturadas pelo Claude in Chrome.
- README: seção de evidências; nota sobre npm install --legacy-peer-deps (DEF-05); contagem de defeitos atualizada.

## 2026-12-12 — README e telas
- README do projeto com descrição, telas, como acessar e executar, base de conhecimento, tecnologias, ferramentas de IA, segurança, testes e limitações.
- Telas em docs/prints/.

## 2026-12-11 — Publicação da versão com resumo
- Versão com "Resumir conversa" publicada em nexa-answer-companion.lovable.app (botão 変更を公開 do Lovable).

## 2026-12-11 — Ajuste do resumo (DEF-04)
- Resumo em lista, com até 30 palavras por item e "Documentos citados" em linha separada.
- Quebras de linha do resumo preservadas na tela.
- Botão Copiar copia texto sem os asteriscos do negrito.

## 2026-12-11 — Resumo da conversa (enviado pelo aluno ao GitHub)
- Novo botão "Resumir conversa" no cabeçalho, visível depois da primeira resposta.
- Nova rota /api/summary e instruções em src/lib/summary-prompt.server.ts.
- Validação compartilhada entre chat e resumo em src/lib/chat-validation.ts, sem mudar as regras do chat.
- 11 testes novos em src/test/summary.test.ts.
- Botões do cabeçalho com texto curto no celular ("Resumir", "Nova").

## 2026-12-11 — Correção DEF-03 (commit afbfebc9)
- Limite de 3.000 caracteres por resposta anterior e de 12.000 por requisição.

## 2026-12-09 — Versão publicada (commit fa8e15f8)
- Chat com base de conhecimento, citação de fonte, limite de 1.000 caracteres por mensagem e de 20 mensagens por hora por IP.
- Correções DEF-01 (linha "Fonte:" em respostas sem informação) e DEF-02 (corte silencioso de texto longo).
