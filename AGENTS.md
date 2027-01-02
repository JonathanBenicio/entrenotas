# EntreNotas

Responda em português do Brasil. Preserve áudio local, uso visitante, React, Vite e a rota Pages `/entrenotas/`. A 7.3 usa IndexedDB. A nova biblioteca Supabase começa vazia, sem migração nem escrita dupla.

## Contexto sob demanda

Comece pelo pedido, estado do Git e trechos afetados. Localize seções com `rg`. Consulte README.md para uso e comandos, roadmap-v2.md para prioridades, ROADMAP.md para histórico e roadmap-dados.md para consentimento e telemetria. O plano v2 prevalece sobre o histórico. Use a seção pertinente de [modelos.md](modelos.md) conforme a intenção. Preserve o escopo de avaliações, revisões e protótipos.

## Agentes e plugins

Selecione automaticamente os recursos pertinentes sem exigir menções. Leia a habilidade aplicável antes de usar cada plugin. Consulte [orientações por assunto](fluxo-desenvolvimento.md#plugins-por-assunto) quando necessário. Para UI, use Product Design em auditorias e Brilliant antes de novos layouts. Para áudio original use Sound quando disponível. Mantenha exercícios de alturas exatas na síntese local.

Resolva pedidos simples diretamente. Quando a delegação estiver autorizada e houver frentes independentes, selecione os perfis em `.codex/agents/` pela descrição. Use até dois ao mesmo tempo, sem delegação recursiva. Passe objetivo, arquivos exclusivos, restrições e aceite. Prefira contexto mínimo. Se o perfil ou modelo faltar, execute localmente com o modelo disponível. O agente principal integra, valida e centraliza registros externos e commits.

Respeite a autorização do pedido para publicar, gastar créditos, migrar dados, delegar, alterar permissões e enviar mensagens ou arquivos. Preserve credenciais, dados pessoais, gravações e links internos fora do Git público. Com saldo desconhecido, prefira alternativa local.

## Continuidade

Ao retomar, consulte ai-memory quando conectado usando o projeto de `.ai-memory.toml` e confirme os fatos nas fontes originais. Antes de concluir conversas relevantes, atualize automaticamente a base “Ideias, discussões, pesquisas e decisões” na página EntreNotas do Notion do Jonathan, salvo pedido em contrário. Confirme o repositório e a conexão. Se o destino for ambíguo, suspenda a escrita e informe a pendência. Pesquise por chave, assunto e vínculos. Preserve histórico e justificativas, registre apenas sínteses seguras e confira a gravação.

Use Linear para trabalho aprovado, GitHub para issues técnicas, código, PRs e CI/CD e Markdown para planos. Atualize ai-memory quando disponível e autorizado. Informe falhas de persistência. Consulte o [fluxo de conhecimento](fluxo-desenvolvimento.md#conhecimento-e-continuidade) para detalhes.

## Conferência automática de entrega

Para trabalho aprovado, confira a [rotina de entrega](fluxo-desenvolvimento.md#conferência-de-entrega) antes de iniciar e antes de responder. Localize ou crie a tarefa pertinente no Linear, registre o início, inclua o identificador no commit e confira PR, CI do SHA atual, roadmap e conhecimento. Atualize o estado conforme a evidência. Use Done somente após confirmar o merge do escopo completo. Relate falhas de sincronização.

## Aplicação e validação

Em um redesenho de Ferramentas, avalie se o título, o exemplo e a área clicável de cada card deixam a ação clara. No explorador de tríades, confira se o guia, o diagrama, os instrumentos e o áudio representam a mesma fundamental, terça e quinta. Ofereça alternativas por teclado e indique as funções das notas também por texto.

Para mudanças na aplicação, use Node.js 22 ou superior. Instale com `npm ci` quando necessário. Use TypeScript estrito para novos módulos e execute `npm run typecheck` antes dos testes. Inicie `npm run dev -- --strictPort` na porta 5173 e execute `npm test` em outro terminal. Para mudanças de interface, rode também `node mobile.mjs`. Valide a distribuição com `npm run build`. Reserve `npm run pages` para atualizações intencionais de docs/. Para mudanças apenas na documentação, revise o texto e os comandos citados.
