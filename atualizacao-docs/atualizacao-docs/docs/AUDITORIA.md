# AUDITORIA DE CÓDIGO — Assistente Nexa

Data: 2026-12-09
Auditor: Claude (chat), a pedido do aluno
Origem do código: ZIP do repositório privado yukio-tajima-netizen/nexa-answer-companion (branch main, commit fa8e15f8), enviado pelo aluno
Tipo: auditoria somente leitura. Nenhum arquivo do repositório foi alterado.

## Método
1. Leitura dos arquivos do servidor, do cliente e de configuração.
2. Execução, em ambiente isolado, dos testes que o próprio Lovable escreveu (src/test/chat-validation.test.ts e src/test/rate-limit.test.ts) e de 8 testes adicionais escritos na auditoria. O serviço de IA foi simulado (mock); nenhuma chamada real foi feita.
3. Comparação da base de conhecimento do código com o arquivo original base-completa.txt.
4. Verificação de vulnerabilidades conhecidas em dependências com npm audit.

Resultado da execução: 22 testes, 22 aprovados (3 arquivos).

## Achados

| # | Item | Resultado | Evidência | Explicação |
|---|---|---|---|---|
| 1 | Chave de API e segredos | OK | AGENTS.md:23-29; busca por api_key, secret, token, Bearer, process.env sem ocorrências no código | Nenhuma chave no repositório. A chave LOVABLE_API_KEY é gerenciada pelo Lovable e usada pelo pacote @lovable.dev/ai-gateway no servidor. |
| 2 | Separação servidor e navegador | OK | chat-prompt.server.ts e knowledge-base.server.ts importados só por src/routes/api/chat.ts:8 e chat-prompt.server.ts:1; componentes importam apenas src/lib/chat-validation.ts, sem dados sensíveis | Confirmado também em produção pelo T-15. |
| 3 | Validação no servidor (T-16) | OK | chat-validation.ts:11-64; chat.ts:57-58 | Executado: 1001 caracteres, 11 mensagens, role "system" e corpo não JSON retornam 400 sem chamar o modelo. |
| 4 | Limite por IP (T-17) | OK, com atenção | rate-limit.server.ts:16-43; chat.ts:60-66 | Executado: 21ª mensagem bloqueada com 429, contagem por endereço, liberação após 1 hora, recusas não contam, limpeza acima de 5000 endereços. Atenção: sem o cabeçalho cf-connecting-ip, o IP vem do primeiro valor de x-forwarded-for, que o cliente pode escrever (rate-limit.server.ts:40). Os indícios (.gitignore com Wrangler, comentário em server.ts:47) apontam hospedagem na Cloudflare, que costuma preencher cf-connecting-ip; não foi possível confirmar. Limitações da contagem em memória já aceitas na DEC-07. |
| 5 | Tratamento de erros | OK | chat.ts:23-45, 95-102 | Mensagens genéricas em português, sem detalhes internos. Erros do serviço de IA são registrados só no servidor. |
| 6 | Prompt injection | OK, com problema de custo | chat.ts:72-73; chat-validation.ts:6, 47-48 | Prompt de sistema vai separado das mensagens; role "system" é recusado. Problema (DEF-03): o navegador envia o histórico, e o servidor aceita mensagens do assistente de até 20.000 caracteres sem conferir se foram realmente geradas. Uma requisição pode carregar cerca de 180.000 caracteres de histórico falso, o que multiplica o custo por pergunta e pode esgotar a cota de IA. Também permite inventar respostas anteriores, com efeito só na sessão de quem faz isso. |
| 7 | Privacidade e logs | OK | chat.ts:37, 43; lovable-error-reporting.ts | Perguntas, respostas e IPs não são gravados em log. IPs ficam só na memória do limite por até 1 hora. O relatório de erros ao Lovable envia mensagem de erro e rota, não o conteúdo do chat. |
| 8 | Dependências | OK, com ressalva | npm audit: 0 vulnerabilidades em 647 pacotes | Ressalva: o lockfile do projeto é do Bun (bun.lock); a verificação usou versões resolvidas pelo npm, que podem diferir. O template traz dependências não usadas pelo chat (ex.: recharts, react-day-picker), sem impacto de segurança identificado. |
| 9 | Exibição das respostas (XSS) | OK | AssistantMessage.tsx:10 | ReactMarkdown sem plugin de HTML bruto: HTML vindo do modelo não é executado. |
| 10 | Integridade da base de conhecimento | OK | knowledge-base.server.ts | Conteúdo idêntico a base-completa.txt, exceto espaços no final. |

## Defeito aberto

DEF-03 (gravidade média para este projeto): histórico enviado pelo navegador sem limite de tamanho adequado para mensagens do assistente. Correção sugerida: limitar cada mensagem do assistente a 3.000 caracteres e o total da requisição a 12.000 caracteres, com erro 400 acima disso. As respostas observadas nos testes ficaram bem abaixo de 1.500 caracteres.

## Informações úteis para o documento teórico
- Modelo de IA usado pelo app, segundo o código: "openai/gpt-6-astra", acessado pelo Lovable AI Gateway (chat.ts:71), com esforço de raciocínio "low" (chat.ts:74). O nome vem do código; não foi verificado fora dele.
- Framework: TanStack Start (React) com rota de servidor; validação com Zod.
- O Lovable gerou testes automatizados (src/test/) e um arquivo AGENTS.md com regras para agentes de IA que trabalham no projeto (exemplo de gerenciamento de contexto).
- O Lovable criou um arquivo .lovable/north-star/north-star.md com o objetivo do produto ("Os colaboradores sabem o que a política da empresa diz sobre a sua situação").

## Não verificado
- Comportamento real da hospedagem quanto ao cabeçalho cf-connecting-ip.
- Conteúdo da área Secrets do Lovable.
- Chamadas reais ao serviço de IA (os testes usaram simulação).
- Versões exatas do bun.lock.

## Reauditoria — 2026-12-11
- Código: commit afbfebc9 (ZIP enviado pelo aluno).
- Diferenças em relação ao commit fa8e15f8: apenas src/lib/chat-validation.ts e src/test/chat-validation.test.ts.
- Mudanças: mensagem do assistente limitada a 3.000 caracteres; total da requisição limitado a 12.000; mensagem de erro "Requisição inválida: conversa longa demais. Clique em Nova conversa."; 2 testes novos.
- Interface: não foi alterada e não precisava. Ela já mostra o texto de erro vindo do servidor (src/routes/index.tsx:56-57, 266), e o botão "Nova conversa" fica sempre no cabeçalho (index.tsx:191).
- Execução: 27 testes, 27 aprovados, incluindo 3 testes novos da auditoria: histórico falso de 9 respostas de 3.000 caracteres recusado com 400 sem chamar o modelo; resposta antiga de 20.000 caracteres recusada; conversa normal aceita.
- DEF-03: fechado.
- Observação de uso: com o botão "Tentar novamente", a mesma conversa longa seria reenviada e recusada de novo. A mensagem orienta a clicar em "Nova conversa". Sem correção necessária.
