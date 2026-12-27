# REQUISITOS — Copiloto Corporativo com IA

Disciplina: IA Generativa Aplicada ao Desenvolvimento (UniFECAF)
Origem: enunciado "Construindo um Copiloto Corporativo com IA" (PDF)

## Pendências do enunciado

- O PDF pula da seção 3 para a 5. Verificar no AVA se a seção 4 existe (critérios de avaliação ou prazo).
- Prazo de entrega: 30/01/2027 (informado pelo aluno).
- Não informados: pesos de avaliação, formato do documento teórico, trabalho individual ou em grupo.

## Matriz de rastreabilidade

Estados: Não iniciado · Em planejamento · Em implementação · Implementado · Em validação · Validado · Bloqueado · Concluído

### Entregável 1 — Parte teórica (documento)

| ID | Requisito | Evidência | Validação | Estado |
|---|---|---|---|---|
| T1 | Contextualização do problema | Seção no documento | Revisão contra enunciado | Concluído (PDF final, 2026-12-25) |
| T2 | Descrição da solução | Seção no documento | Coerência com o app publicado | Concluído (PDF final, 2026-12-25) |
| T3 | Ferramentas de IA usadas no desenvolvimento | Seção + prints | Cada ferramenta citada tem evidência | Concluído (PDF final, 2026-12-25) |
| T4 | Como a IA auxiliou na criação | Seção + prints de prompts | Exemplos reais, não genéricos | Concluído (PDF final, 2026-12-25) |
| T5 | Agentes, automações ou gerenciamento de contexto | Seção + prints | Uso real descrito | Concluído (PDF final, 2026-12-25) |
| T6 | Benefícios e limitações | Seção | Limitações observadas nos testes | Concluído (PDF final, 2026-12-25) |
| T7 | Ética, responsabilidade e governança | Seção | Relacionar com OWASP LLM e decisões do projeto | Concluído (PDF final, 2026-12-25) |

### Entregável 2 — Parte prática

| ID | Requisito | Evidência | Validação | Estado |
|---|---|---|---|---|
| P1 | Link publicado ou demonstrável | URL | Abrir em aba anônima, sem login | Validado (janela anônima, sem login, 2026-12-09) |
| P2 | Interface funcional | Prints | Teste funcional | Validado (T-01 a T-15, prints do aluno) |
| P3 | Consulta em linguagem natural | Prints | Bateria de testes (TESTES.md) | Validado (TESTES.md) |
| P4 | Base de conhecimento | Documentos da empresa fictícia | Respostas citam a fonte correta | Validado (T-01 a T-13; conteúdo idêntico ao original, AUDITORIA.md) |
| P5 | Evidências de IA no desenvolvimento | docs/EVIDENCIAS.md e docs/evidencias/ | Prints datados de cada fase | Validado (docs/EVIDENCIAS.md e docs/evidencias/ no GitHub) |
| P6 | IA como funcionalidade principal | App | Respostas geradas pelo modelo com base nos documentos | Validado (rota /api/chat chama o modelo via Lovable AI Gateway; T-01 a T-13) |
| P7 | README.md (descrição, tecnologias, ferramentas de IA, prints, como acessar) | README.md | Conferir os 5 itens | Validado (README no GitHub com as 5 telas, conferido em 2026-12-12) |

### Entregável 3 — Vídeo pitch

Link: https://drive.google.com/file/d/1foMap7So_BcXVZD8AU_0HhJDzd8iMP1y/view?usp=sharing

| ID | Requisito | Evidência | Validação | Estado |
|---|---|---|---|---|
| V1 | Até 4 minutos | Vídeo | Duração conferida | Concluído (vídeo de 2min33s, 2026-12-27) |
| V2 | Problema proposto | Roteiro | Revisão do roteiro | Concluído (vídeo de 2min33s, 2026-12-27) |
| V3 | Solução desenvolvida | Roteiro | Revisão do roteiro | Concluído (vídeo de 2min33s, 2026-12-27) |
| V4 | Demonstração do app funcionando | Vídeo | Demo ensaiada | Concluído (vídeo de 2min33s, 2026-12-27) |
| V5 | Uso de IA no desenvolvimento | Roteiro | Revisão do roteiro | Concluído (vídeo de 2min33s, 2026-12-27) |
| V6 | Ferramentas utilizadas | Roteiro | Revisão do roteiro | Concluído (vídeo de 2min33s, 2026-12-27) |
| V7 | Desafios e aprendizados | Roteiro | Revisão do roteiro | Concluído (vídeo de 2min33s, 2026-12-27) |
| V8 | Publicado em YouTube, Loom ou Drive com link acessível | Link | Abrir em aba anônima | Concluído (vídeo de 2min33s, 2026-12-27) |

### Diferenciais (não obrigatórios)

| ID | Diferencial | Estado |
|---|---|---|
| D1 | Uso de MCP | Implementado no processo: documento teórico escrito pelo Claude com ferramentas de documentos via MCP (2026-12-12) |
| D2 | Agentes especializados | Não iniciado |
| D3 | Integração com APIs externas | Não iniciado |
| D4 | Histórico de conversas | Não iniciado |
| D5 | Geração de resumos ou recomendações | Validado e publicado (T-18 a T-21) |
