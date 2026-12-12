# DECISÕES

## DEC-01 — Plataforma de construção: Lovable
- Data: 2026-12-09
- Estado: Aprovada
- Alternativa considerada: código próprio (React + Vite + função serverless) com GitHub Copilot.
- Justificativa: Lovable está citado no enunciado, gera interface e backend com menos esforço e permite publicar rapidamente.
- Consequências: dependência de créditos do plano do Lovable; limites de uso de IA a verificar na conta.

## DEC-02 — Papel de cada ferramenta de IA
- Data: 2026-12-09
- Estado: Aprovada
- Claude (chat): planejamento, base de conhecimento, prompt de sistema, prompts para o Lovable, testes, documentação, roteiro.
- Lovable: construção e publicação do app. Prompts enviados pelo aluno.
- Claude Code: auditoria e correções pontuais no repositório GitHub sincronizado.
- Claude in Chrome: execução da bateria de testes no app publicado.
- Restrição: publicação, uso de serviços pagos e alterações de escopo exigem autorização do aluno.

## DEC-03 — Base de conhecimento fictícia
- Data: 2026-12-09
- Estado: Aprovada
- Justificativa: evitar uso de documentos reais de qualquer empresa.

## DEC-04 — Estratégia de recuperação de informação
- Data: 2026-12-09
- Estado: Proposta
- Opção inicial: enviar os documentos inteiros no contexto do modelo (base pequena, 8 a 12 documentos).
- Alternativa (diferencial): busca semântica com embeddings (RAG).

## DEC-05 — Prompt de sistema no backend
- Data: 2026-12-09
- Estado: Aprovada
- Decisão: o prompt de sistema e a base de conhecimento ficam no backend (função de servidor). O navegador envia apenas a pergunta e o histórico da conversa.
- Justificativa: evita expor a chave de API e dificulta a manipulação das regras pelo usuário.
- Técnicas usadas no prompt: restrição às fontes (grounding), citação obrigatória, resposta explícita de "não encontrei", delimitação da base com tags, regras contra prompt injection.

## DEC-06 — Arquitetura ajustada pelo Lovable
- Data: 2026-12-09
- Estado: Aceita e verificada (T-15 aprovado em 2026-12-09)
- O que mudou: o projeto gerado não usa edge functions. O chat é uma rota do servidor do app (src/routes/api/chat.ts) e a base fica em src/lib/knowledge-base.server.ts, constante KNOWLEDGE_BASE.
- Lovable Cloud não foi ativado (sem login e sem conversas salvas, não é necessário). A IA usa o saldo de uso do workspace, com autorização do aluno.
- O prompt de sistema fica em src/lib/chat-prompt.server.ts.
- Objetivo original preservado: prompt, base e chave ficam no servidor, segundo o relato do Lovable.
- Verificação pendente: confirmar que a base e a chave não aparecem no código entregue ao navegador (teste em TESTES.md, etapa 5).
- Consequência: o diferencial "histórico de conversas" salvo em banco exigirá ativar o Lovable Cloud.

## DEC-07 — Limite de uso por visitante em memória
- Data: 2026-12-09
- Estado: Aprovada
- Contexto (relatado pelo Lovable): workspace no plano Free; saldo de 7,70 créditos; IA com cota gratuita de 4 créditos/mês, depois consome o saldo; Cloud com 20 créditos gratuitos/mês, custo não estimável com precisão; no plano Free não é possível comprar créditos avulsos.
- Alternativas: contagem no Lovable Cloud (mais confiável, custo incerto); não limitar.
- Decisão: limite de 20 mensagens por hora por IP, em memória no servidor.
- Limitações aceitas: a contagem zera quando o servidor reinicia, se divide entre cópias do servidor, é por IP (rede compartilhada divide a cota; VPN reinicia). Reduz abuso por descuido, não impede abuso deliberado.
- Risco principal identificado: não é financeiro, é de disponibilidade. Se os créditos acabarem, o chat passa a mostrar erro, possivelmente durante a correção.

## Registro — Medição do custo por pergunta (2026-12-09)
- Fonte: Lovable > プランとクレジット使用量 > Usage details, barra do dia 9.
- Antes: Run 1,13 créditos. Depois de 5 perguntas no app: Run 1,34. Diferença: 0,21, ou cerca de 0,04 crédito por pergunta.
- Todo o Run até agora foi coberto pela cota gratuita.
- Estimativa: a cota de IA de 4 créditos/mês (informada pelo Lovable, não exibida na tela) comporta cerca de 95 perguntas por mês. Restam cerca de 2,66 créditos de cota em dezembro, ou umas 60 perguntas. O saldo de 5,60 (válido até 09/12/2027, não renova) funciona como reserva.
- Limitações da medição: amostra de 5 perguntas; o Run pode incluir custos de hospedagem além da IA; respostas longas podem custar mais.
- Créditos diários de construção: zeram à meia-noite UTC (9h no Japão). Pedidos de construção feitos depois de esgotar a cota diária consomem o saldo de 5,60.

## Registro — Publicação (2026-12-09)
- O Claude in Chrome recebeu a tarefa de renomear e publicar, mas relatou que não conseguiu.
- O aluno publicou manualmente pelo botão 公開 do Lovable.
- Nome do projeto e endereço (nexa-answer-companion.lovable.app) foram os sugeridos pelo Lovable na publicação. Mantidos para não quebrar o link.
- Validação: acesso sem login em janela anônima e T-15 aprovado.
- Uso no documento teórico: exemplo de limitação de agente de navegador e de verificação humana do resultado.

## DEC-08 — Repositório GitHub e menor privilégio
- Data: 2026-12-09
- Estado: Concluída (restrição aplicada pelo aluno; sincronização confirmada com Re-check em 2026-12-09)
- Repositório: yukio-tajima-netizen/nexa-answer-companion, branch main, sincronizado com o Lovable (Lovable > その他 > 開発者 > Git).
- O Lovable criou automaticamente um commit "Add project README".
- Para criar o repositório, o app lovable.dev no GitHub foi autorizado com acesso a todos os repositórios (leitura e escrita de código, administração e workflows).
- Ação de menor privilégio: restringir o app lovable.dev a "Only select repositories", apenas nexa-answer-companion.
- Visibilidade do repositório: privado (cadeado no GitHub, 2026-12-09). Manter privado até o fim do trabalho.

## DEC-09 — Fluxo de alterações pelo GitHub
- Data: 2026-12-11
- Estado: Aprovada pelo aluno
- Decisão: alterações de código são escritas e verificadas pelo Claude (chat) a partir do ZIP do repositório, entregues em um pacote e enviadas pelo aluno ao GitHub pela interface web. O Lovable sincroniza a partir do GitHub.
- Justificativa: economizar créditos de construção do Lovable.
- Verificação antes de cada entrega: typecheck (tsc), lint (eslint/prettier), testes (vitest), build de produção (vite build) e teste das rotas em servidor local.
- Regras respeitadas: AGENTS.md do projeto (não editar arquivos gerados à mão; chaves fora do navegador; prompts e base só no servidor). O routeTree.gen.ts enviado foi regenerado pela ferramenta no build, não editado à mão.
- Risco: uma alteração que quebre o build no Lovable. Mitigação: build de produção executado antes; reversão pelo histórico do GitHub ou do Lovable.

## DEC-10 — Diferencial: resumo da conversa
- Data: 2026-12-11
- Estado: Publicado em 2026-12-11 e validado no link público (T-21)
- Decisão: botão "Resumir conversa" que gera um resumo das perguntas e respostas da conversa atual.
- Rota nova /api/summary. Envia ao modelo só a conversa (sem a base de conhecimento), o que reduz o custo. Mesmos limites do chat e mesmo contador por hora (cada resumo conta como uma mensagem).
- A conversa vai ao modelo como texto citado entre <conversa> e </conversa>, com remoção de tentativas de fechar o delimitador.
- Limitação: resume no máximo as últimas 10 mensagens e até 12.000 caracteres.
- Alternativa descartada: histórico de conversas salvo (exige Lovable Cloud, custo incerto).

## Registro — Prints do README (2026-12-12)
- O Claude in Chrome preparou e capturou as 5 telas do app publicado (início, resposta com fonte, "não encontrei", resumo, limite de texto) e entregou os arquivos de imagem.
- Os nomes originais dos arquivos começam com "mcp-claude-in-chrome", o que sugere que o agente usa MCP para controlar o navegador. Ainda não verificado na documentação oficial; não afirmar no trabalho sem essa confirmação.
- O README do Lovable (com a frase residual "Implement exactly the screenshot and nothing else") foi substituído pelo README do projeto.
