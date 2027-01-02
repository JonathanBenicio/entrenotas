# EntreNotas — Modelos de trabalho

Escreva o objetivo em linguagem natural. O Codex usa [AGENTS.md](AGENTS.md) para escolher os recursos disponíveis no projeto e preencher o modelo adequado. Os exemplos abaixo são pedidos possíveis. Eles não disparam tarefas por conta própria.

| Exemplo de pedido | Modelo | Resultado esperado |
| --- | --- | --- |
| “Mapeie como ouvir uma aba no celular” | Descoberta | Evidências por navegador, riscos e recomendação |
| “Organize a próxima entrega da biblioteca” | Entrega | Escopo, dependências e aceite sem iniciar o código |
| “O botão de parar fica travado. Investigue” | Defeito | Reprodução, impacto e hipótese testável |
| “Compare dois fluxos de importação” | Experiência | Alternativas, protótipo se necessário e decisão |
| “Revise a segurança da biblioteca” | Dados | Matriz de acesso e achados priorizados |
| “Revise este PR” | Revisão | Problemas reproduzíveis e cobertura |
| “Confira o consumo gratuito” | Cotas | Uso mensurado, lacunas e medidas de economia |
| “Prepare a apresentação da versão” | Divulgação | Roteiro e materiais para revisão |

## Registro de conhecimento

Usar automaticamente durante descoberta, revisão, pesquisa ou decisão relevante. Um mesmo assunto pode evoluir de ideia a decisão no mesmo registro.

- **Identidade** — Chave estável, assunto, categoria e tipo (Ideia, Discussão, Pesquisa ou Decisão).
- **Contexto** — Origem, data de referência, pergunta, benefício esperado, alternativas e evidências. Conservar as datas automáticas de criação e atualização.
- **Avaliação** — Impacto, esforço, riscos e dependências, potencial comercial. Identificar estimativas e deixar dados desconhecidos em aberto.
- **Histórico** — Estado, mudança datada, motivo, escopo aprovado quando houver, questões em aberto e condição de revisão.
- **Referências** — Fontes consultadas, links de Linear e GitHub quando existentes. Incluir vínculos adicionais no corpo. Guardar apenas sínteses sem dados privados.
- **Retomada no ai-memory** — Projeto, contexto vigente, ponto de retomada e referências verificadas. Consultar a entrada existente antes de atualizar.

## Descoberta

- Pergunta, público e situação de uso.
- Hipóteses, opções, limitações técnicas e termos aplicáveis.
- Evidências, fontes, custo e lacunas.
- Recomendação com condição para avançar. Não iniciar implementação.

## Entrega

- Resultado observável para quem estuda.
- Marco P0–P4, dependências e exclusões.
- Cenário de aceite com condição inicial, ação e resultado.
- Falha ou indisponibilidade, impacto em privacidade e consumo.
- Evidência exigida e procedimento de reversão.

## Defeito

- Versão, navegador, dispositivo e permissões.
- Passos mínimos usando material sintético, resultado observado e esperado.
- Frequência, impacto, regressão e alternativa disponível.
- Evidência sem dados pessoais e teste que demonstraria a correção.

Os três primeiros modelos também ficam no Linear com o prefixo EntreNotas. Para relatos públicos, usar os formulários de [defeito](.github/ISSUE_TEMPLATE/defeito.yml) e [ideia](.github/ISSUE_TEMPLATE/ideia.yml). Conferir duplicatas antes de registrar.

## Experiência

- Objetivo, ponto de entrada e ação principal.
- Comparar número de passos, clareza, acessibilidade e recuperação de erros.
- Conferir teclado, celular, foco, contraste e estado sem permissão.
- Justificar a escolha e registrar se foi uma análise ou teste com usuários.

## Dados

- Identificar ambiente, recurso, finalidade, retenção e dados que ficam no dispositivo.
- Conferir permissões da API, políticas de linha, funções privilegiadas e arquivos privados. Ver [guia do Supabase](https://supabase.com/docs/guides/api/securing-your-api).
- Registrar o resultado de cada caso como permitido, bloqueado ou não testado. Usar apenas dados sintéticos em ambiente de teste autorizado.

| Cenário da biblioteca privada | Resultado esperado |
| --- | --- |
| Visitante | Estudo local disponível. Nenhuma leitura ou escrita na biblioteca privada. |
| Conta A sobre estudo próprio | Criar, consultar, corrigir e excluir quando a revisão for válida. |
| Conta B sobre estudo de A | Bloquear leitura, escrita, exclusão e vínculos indiretos de análises ou anotações. |
| Tentativa de trocar o proprietário | Impedir a mudança por atualização comum. |
| Revisão desatualizada | Preservar a versão mais recente e apresentar conflito. |

- Documentar achado, evidência mínima, risco, tratamento sugerido e como conferir o resultado. Uma revisão não aplica migrações.

## Revisão

- Conferir a tarefa e o diff. Ordenar achados por gravidade e indicar arquivo, trecho e forma de reproduzir.
- Informar comandos executados, resultados, riscos e lacunas. Checar o [modelo de PR](.github/pull_request_template.md).
- Separar preparo, envio para revisão, merge e publicação. Informar a última etapa confirmada.

## Cotas

| Serviço e escopo | Período | Uso / limite | Percentual | Fonte e data | Ação |
| --- | --- | --- | --- | --- | --- |
| Exemplo hipotético de armazenamento | Atual | 350 / 500 MB | 70% | Simulação | Revisar retenção |

Não somar projetos sem identificar cotas compartilhadas. Sinalizar 70% ou mais, cobrança e possibilidade de suspensão. Onde faltar acesso, registrar “indisponível” e o painel oficial. Não consumir créditos para medir o saldo.

## Divulgação

- Público, canal e funcionalidade já validada.
- Demonstração com dados fictícios, licença dos ativos, legendas e duração.
- Rascunho, evidências das afirmações e destino previsto. Publicar somente quando autorizado.
