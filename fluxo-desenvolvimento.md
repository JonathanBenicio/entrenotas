# EntreNotas — Desenvolvimento com planos gratuitos

Escopo da análise — integrações e habilidades disponíveis nesta sessão. A presença de uma ferramenta não confirma login, assinatura, créditos disponíveis ou acesso ao projeto. Os links abaixo mostram ofertas públicas. Conferir a conta antes de consumir recursos. A meta é manter o custo recorrente em R$ 0.

## Conhecimento e continuidade

O Codex aplica este fluxo ao trabalhar com as instruções do EntreNotas e as conexões disponíveis. A seleção ocorre pela intenção da conversa. A revisão semanal de cotas tem finalidade própria.

1. **Retomar.** Consultar ai-memory no contexto do repositório e localizar no Notion do Jonathan a página raiz EntreNotas. Confirmar o link para JonathanBenicio/entrenotas, a base interna e o esquema. Manter identificadores e links privados fora do Git público.
2. **Pesquisar.** Consultar a base por chave estável, título, variantes de termos e URLs de origem. Examinar as páginas de resultados. Para um assunto recorrente, conservar a chave existente, como `entrenotas/aba`. Para assunto novo, usar `entrenotas/<tema>` e conferir a ausência de equivalente antes de criar.
3. **Registrar.** Consolidar mudanças relevantes em um registro por assunto com o [modelo de conhecimento](modelos.md#registro-de-conhecimento). Atualizar a página temática quando surgir um assunto novo. Acrescentar uma entrada datada ao histórico quando mudar a decisão, mantendo as razões anteriores. Omitir mensagens rotineiras e informações sensíveis.
4. **Decidir.** Usar Ideia, Em discussão ou Em pesquisa durante descoberta. Aprovada exige manifestação explícita com escopo e fonte. Aprovar uma pesquisa autoriza apenas a pesquisa. Registrar Adiada ou Descartada quando houver decisão correspondente. Para trabalho aprovado, conferir o projeto EntreNotas no Linear e reutilizar a tarefa antes de criar uma nova dentro do pedido. Planejada, Em desenvolvimento e Entregue exigem evidência de planejamento, execução ou entrega.
5. **Verificar.** Conferir após salvar a chave, o estado, os vínculos e o histórico. Após falha incerta, consultar novamente antes de repetir. Usar Linear como referência de prioridade e andamento, GitHub para evidências técnicas e Markdown para planos. Resumir no ai-memory a decisão vigente, referências e pendência seguinte. Em caso de indisponibilidade, informar a lacuna e retomar pelas fontes verificáveis na sessão seguinte.

## Uma tarefa do início à publicação

1. **Planejar no [roadmap v2](roadmap-v2.md).** Escolher uma entrega pequena com resultado observável. Manter uma tarefa em desenvolvimento por vez. Usar Linear para a fila de trabalho e GitHub para código, revisão e histórico. Vincular a discussão de origem no Notion à tarefa aprovada. Conferir duplicatas antes de criar trabalho.
2. **Detalhar a tarefa.** Registrar problema, resultado esperado, critérios de aceite, privacidade e o que fica para depois. Usar os estados Fila → Pronta → Em desenvolvimento → Revisão → Concluída. Levar o identificador da tarefa para a branch e o PR.
3. **Investigar antes de gerar.** Conferir o código e a versão no package-lock.json. Consultar Context7 para dúvidas pontuais e confirmar permissões de mídia na documentação oficial. Para mudanças de interface, seguir [AGENTS.md](AGENTS.md) no ambiente local. Usar dados fictícios nos protótipos.
4. **Implementar em uma branch curta.** Trabalhar com Codex no repositório existente. Pedir uma mudança por vez. Evitar gerar outra aplicação para importar de volta. Revisar o diff, dependências, segredos e tráfego de rede.
5. **Testar localmente** com Node.js 22 ou superior. Em uma instalação limpa, executar npm ci. Iniciar o Vite e deixar o terminal aberto.

   ```sh
   npm run dev -- --strictPort
   ```

   Em outro terminal, na mesma pasta, executar os testes e o build. Para mudanças de interface, incluir o teste móvel.

   ```sh
   npm run typecheck
   npm test
   node mobile.mjs
   npm run build
   ```

   Os testes de navegador usam localhost na porta 5173 e Chromium. Configurar CHROME se o executável estiver em outro caminho. O teste móvel emula um aparelho. Validar microfone, permissões e captura em dispositivos reais. Para os dois MP3 privados, seguir o [plano de testes locais](plano-testes.md).
6. **Revisar e entregar.** Incluir no PR o que mudou, como reproduzir, resultados, limites e como reverter. Para mudanças visuais, anexar evidências sem dados pessoais. Após autorização de publicação, gerar a distribuição com `npm run pages`, revisar `docs/` e conferir o site em `/entrenotas/`. Conferir a entrega conforme a rotina abaixo.
7. **Validar PRs automaticamente.** O [workflow](.github/workflows/validacao.yml) valida PRs que alterem algo além de Markdown e docs/. Também permite disparo manual após inclusão na branch padrão. Cancela execuções superadas, usa permissões de leitura e não publica. O GitHub precisa receber o arquivo e permitir Actions para o fluxo executar.

## Conferência de entrega

O agente principal executa esta rotina nas sessões autorizadas de implementação, revisão e retomada. A conferência depende das conexões disponíveis na sessão.

1. **Antes de implementar**, confira o projeto EntreNotas, o marco, o assunto e os vínculos no Linear. Reutilize o registro ou crie a tarefa aprovada com objetivo, aceite e dependências. Passe para In Progress ao iniciar.
2. **Ao publicar a branch**, inclua os IDs JON pertinentes na mensagem do commit e na descrição do PR. Registre no Linear os links do commit, PR e verificações. Preserve o conteúdo anterior e atualize a mesma seção de evidências. No Git público, use IDs e links públicos.
3. **Ao validar**, compare o SHA remoto com o PR e a execução da CI. Registre testes locais e identifique os casos emulados. Para mudanças ignoradas pela CI, registre as verificações locais e a execução anterior com o respectivo SHA. Mantenha entregas parciais em In Progress e passe o escopo pronto para revisão a In Review.
4. **Ao retomar ou concluir**, confira o merge na base prevista e o aceite de cada tarefa antes de marcar Done. Um PR fechado sem merge exige revisão do destino do trabalho. Confira os IDs no roadmap e atualize os registros pertinentes do Notion e do ai-memory conforme o fluxo de conhecimento.
5. **Antes da resposta final**, releia as alterações remotas, confirme estados e vínculos e informe links e pendências. Em falha de conexão ou resposta incerta, consulte o destino antes de repetir a operação para evitar duplicações.

## Onde usar cada integração

| Ferramentas disponíveis | Uso recomendado | Como economizar |
| --- | --- | --- |
| GitHub, Linear | Repositório, PRs e fila de tarefas | Uma fila única. Usar subtarefas simples como checklist. |
| Codex Tasks, Cloud Environment, Browser | Implementação, ambiente isolado e reprodução de falhas | Rodar testes locais primeiro. Abrir tarefa remota quando houver trabalho independente. |
| Context7 | Documentação de bibliotecas por versão | Perguntas específicas após consultar tipos e exemplos locais. |
| Product Design, Brilliant Design, Lovable | Auditar a jornada, prototipar uma interação e testar uma alternativa se houver dúvida | Reutilizar o protótipo aprovado. Reservar Lovable para hipóteses que exijam demonstração funcional. |
| Notion e ai-memory | Conhecimento do produto e continuidade dos agentes, respectivamente | Atualizar por assunto e guardar apenas o contexto necessário. |
| Visualize, ChatGPT Space e Pages | Mapas e material de apoio | Referenciar a fonte no Notion e evitar cópias. |
| Supabase | Auth, PostgreSQL e políticas RLS. Storage e Realtime em etapas posteriores | Enviar eventos compactos sob demanda. Não salvar amostras nem transmitir cada nota ao banco. |
| Neon | Alternativa de PostgreSQL para um experimento isolado | Evitar sincronizar dois bancos ou duplicar credenciais e migrações. |
| GitHub Pages, Netlify, Vercel, Sites | Pages para produção. Netlify para prévias de PR se necessário. Vercel como alternativa e Sites para demonstrações independentes | Evitar builds em vários provedores a cada push. Verificar elegibilidade do plano antes de publicar. |
| Railway, Render | Avaliar somente se surgir uma API que precise ficar acessível remotamente | Manter Basic Pitch no navegador e Demucs no computador. Não depender de créditos de teste para produção. |
| Sound, vídeo, Creative Production, Open Design/OpenMotion, geração de imagens | Material original de demonstração, análise de vídeos de bugs e peças de lançamento | Usar arquivos sintéticos locais para testes repetidos. Evitar enviar gravações pessoais. |
| Google Drive, Docs, Sheets e Slides, ferramentas de PDF, documentos, planilhas e apresentações | Matriz de compatibilidade, relatórios e apresentação de versões | Começar com Markdown. Exportar só quando houver destinatário. |
| Automações, Codex Goals, multiagente | Acompanhar metas e revisões periódicas. Delegar tarefas independentes quando solicitado | Revisão semanal às segundas, 9h de Brasília, nas Automações do responsável. |
| Gmail, Google Calendar e Contacts | Entrevistas, agenda e retorno de testadores | Manter comunicação fora da automação de deploy. |
| Plugin Management, Document Control | Conferir integrações, permissões e sessões de documentos | Conceder acesso apenas aos projetos e arquivos necessários. |
| Hevy, Pets, controles familiares e apoio em crise | Sem função necessária no desenvolvimento do EntreNotas | Manter fora do fluxo e sem acesso aos dados musicais. |

## Orçamento e critérios de troca

| Plano público | Referência de capacidade | Decisão |
| --- | --- | --- |
| [GitHub Free](https://github.com/pricing) | Issues, Projects e 2.000 minutos mensais de CI/CD incluídos conforme elegibilidade. [Runners padrão em repositórios públicos](https://docs.github.com/en/billing/concepts/product-billing/github-actions) têm uso gratuito. | Preferir Linux padrão. Conferir visibilidade e faturamento antes de ativar CI. |
| [Linear Free](https://linear.app/pricing) | 2 equipes e 250 issues | Um projeto EntreNotas na equipe existente. Se o limite atrapalhar, migrar a fila para GitHub Projects. |
| [Supabase Free](https://supabase.com/pricing) | 2 projetos ativos, 500 MB de banco por projeto, 1 GB de arquivos, 5 GB de saída e 5 GB de saída em cache. Pausa após uma semana de inatividade. | Desenvolvimento local e um projeto remoto. Manter análise visitante disponível em caso de pausa. |
| [Lovable Free](https://lovable.dev/pricing) e [Netlify Free](https://www.netlify.com/pricing/) | Há ofertas gratuitas. Créditos e consumo dependem da conta e do recurso. | Consultar saldo antes de gerar protótipos ou ativar prévias automáticas. |
| [Neon](https://neon.com/pricing), [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Railway](https://railway.com/pricing) e [Render](https://render.com/pricing) | Condições próprias de uso, suspensão, teste e cobrança | Avaliar apenas diante de uma necessidade concreta. Verificar restrições comerciais e persistência antes de migrar. |

Para os demais plugins, não foi confirmada uma franquia gratuita individual. Acesso pelo ChatGPT pode consumir limites do plano ou créditos do fornecedor. Revisar semanalmente uso, renovações e recargas automáticas. Investigar qualquer cota que alcance 70% antes de ampliar o uso.

**Exemplo de capacidade** — Se um estudo ocupar 250 kB, 1.000 estudos ocuparão cerca de 250 MB antes de índices e revisões. Já dez gravações de 100 MB consumiriam aproximadamente 1 GB. Medir dez estudos reais autorizados antes de dimensionar. Listar metadados e baixar a análise apenas ao abrir.

## P1 — Ouvir aba após a base TypeScript

| Ordem | Tarefa | Evidência para concluir |
| --- | --- | --- |
| 1 | Reproduzir o fluxo atual de importação e registrar uma referência | Testes e build com resultados registrados antes da mudança. |
| 2 | Capturar uma aba própria com áudio autorizado, sem salvar nem analisar | Cancelar, selecionar aba sem áudio e parar pelos dois controles. Todas as faixas encerradas e nenhum envio de mídia. |
| 3 | Processar janelas incrementais localmente | Registrar navegador, sistema, atraso mediano, p95, perdas e memória após dez minutos. |
| 4 | Reabrir o estudo em outro dispositivo com Supabase | Correção preservada, áudio ausente da nuvem e acesso de outra conta bloqueado por RLS. |

O suporte a Spotify ou YouTube depende das permissões da plataforma e do conteúdo. O teste de captura usa uma aba controlada pela equipe. O navegador de teste em check.mjs usa dispositivos e permissões simulados, portanto o teste manual de consentimento é indispensável.

## Agentes do Codex e consumo de contexto

O [Codex](https://developers.openai.com/codex/subagents/) carrega perfis de projeto em ambientes compatíveis que confiam no repositório. O modelo da sessão principal é preservado. Os perfis especificam modelos para a delegação autorizada. Use execução direta quando a integração custar mais que a divisão.

| Perfil em .codex/agents | Modelo | Escopo |
| --- | --- | --- |
| [entrenotas-frontend](.codex/agents/entrenotas-frontend.toml) | gpt-6.1-terra | Implementa interfaces React e migra componentes para TSX. |
| [entrenotas-audio](.codex/agents/entrenotas-audio.toml) | gpt-6.3-astra | Analisa Web Audio, captura autorizada, DSP, workers e desempenho. |
| [entrenotas-music](.codex/agents/entrenotas-music.toml) | gpt-6.1-terra | Trata harmonia, MIDI, cifras, partituras, instrumentos e pedagogia. |
| [entrenotas-database](.codex/agents/entrenotas-database.toml) | gpt-6.1-terra | Examina Supabase, SQL, Auth, RLS, Storage e sincronização. |
| [entrenotas-infra](.codex/agents/entrenotas-infra.toml) | gpt-6.1-terra | Analisa Vite, PWA, Pages, Cloudflare, Docker, CI e custos. |
| [entrenotas-security](.codex/agents/entrenotas-security.toml) | gpt-6.3-astra | Revisa segurança, privacidade, permissões e tratamento de conteúdo. |
| [entrenotas-test](.codex/agents/entrenotas-test.toml) | gpt-6-luna | Executa regressões delimitadas e testa casos simples. |
| [entrenotas-review](.codex/agents/entrenotas-review.toml) | gpt-6.1-terra | Revisa diffs, compatibilidade e regressões em modo de leitura. |
| [entrenotas-product](.codex/agents/entrenotas-product.toml) | gpt-6-luna | Sintetiza pesquisa, requisitos e propostas para documentação e Notion. |

A [configuração](.codex/config.toml) limita a duas frentes simultâneas e 3.000 tokens de saída por ferramenta no contexto. Ao encontrar truncamento, recupere o trecho específico antes de concluir. A profundidade máxima de um nível se aplica ao backend V1. Mantenha a mesma regra por instrução nos demais. Para criar um perfil, adapte o [modelo TOML](templates/codex-agent-template.toml) fora de qualquer sessão de produção e valide o novo nome e modelo.

O arquivo [.ai-memory.toml](.ai-memory.toml) seleciona o projeto entrenotas no workspace default. O serviço precisa estar instalado ou conectado separadamente. Confirme o destino antes de ler ou gravar. Sem conexão, retome com Git, Notion e Linear. Evite registrar tokens, chaves, áudio e transcrições completas.

Para avaliar consumo, compare tarefas equivalentes com o mesmo modelo e versão do cliente. Some entrada, saída e uso dos agentes, distinguindo tokens em cache. Registre também duração, testes e retrabalho. Use `codex debug prompt-input` para conferir a descoberta local dos perfis em versões compatíveis. O tamanho do texto inicial é apenas um indicador. Compare os tokens efetivos de sessões concluídas antes de estimar economia.

## Plugins por assunto

- **Planejamento e manutenção** — Consulte Linear para a fila EntreNotas e GitHub para issues, branches e PRs relacionados. Quando solicitado o registro, procure duplicatas antes de criar ou atualizar. Use o template EntreNotas de Descoberta, Entrega ou Defeito. Os formulários do GitHub acolhem relatos externos. Vincule o relato a uma tarefa existente em vez de copiar a fila. Guarde ideias em avaliação no Notion. A entrada no Linear exige aprovação explícita do trabalho.
- **Dados, acesso ou custo** — Use Supabase em modo de leitura para identificar projeto e esquema. Confira as orientações de Postgres, RLS e visibilidade na API. Para alternativas de banco, avalie Neon apenas diante de uma limitação concreta ou pedido de comparação. Não duplique os dados.
- **Ambiente, erros e validação** — Use Cloud Environment e terminal para reproduzir o problema. Use Browser para jornadas interativas e Video Understanding para gravações fornecidas para esse fim. Execute os testes pertinentes. Se a tarefa incluir trabalho remoto, use Codex Tasks. Use Goals para metas persistentes solicitadas e multiagente somente com autorização específica para delegar.
- **Exploração visual** — Além das regras abaixo, use Visualize para mapas e comparações interativas. Se for necessário testar um protótipo funcional isolado, use Lovable com dados fictícios e saldo gratuito confirmado. Prefira uma única ferramenta de prototipação por etapa.
- **Hospedagem** — Priorize GitHub Pages. Para avaliar prévias de PR consulte Netlify, para demonstrações independentes consulte Sites e para comparar hospedagem do frontend consulte Vercel. Compare Railway e Render ao avaliar uma API remota. Use os recursos de leitura primeiro. A avaliação não cria projetos, builds pagos ou publicações.
- **Documentação e pesquisa** — Use Markdown no repositório. Para material existente no Drive, Notion ou ChatGPT Space, consulte o serviço de origem. Use Document Control em sessões conectadas e a habilidade de Docs, Sheets, Slides, documentos, PDF, planilhas ou apresentações conforme o formato solicitado. Não replique fontes entre serviços.
- **Divulgação e mídia** — Para uma campanha use Creative Production. Para animação ou vídeo use Open Design/OpenMotion. Para uma imagem utilize geração de imagens. Para música siga a regra Sound abaixo. Para entrevistas e agenda use Calendar, Contacts ou Gmail apenas na tarefa de comunicação correspondente.
- **Recorrência e acesso** — Use Automações para revisões agendadas, pesquisando as existentes antes de cadastrar. Use Plugin Management para lacunas de integração ou permissões. Integrações de uso pessoal sem relação com o desenvolvimento ficam fora do fluxo.

- **Product Design** — Para avaliar um fluxo, use product-design:audit. Para explorar soluções, use product-design:ideate. Sem o plugin, examine a interface em desktop e celular, incluindo navegação por teclado, foco visível, contraste e áreas de toque.
- **Brilliant Design** — Ao propor um novo layout ou interação, use o plugin para prototipar antes de implementar. Se indisponível, use a exploração visual do Product Design ou um protótipo local. Compare as propostas pela facilidade de concluir a tarefa.
- **Context7** — Para dúvidas de API, identifique a versão no package-lock.json e consulte a documentação correspondente. Como alternativa, use a documentação oficial e os tipos instalados.
- **GitHub** — Ao trabalhar com issues, branches ou pull requests, confira o estado remoto em JonathanBenicio/entrenotas. Pesquise duplicatas antes de criar issues. Se necessário, use gh ou Git conforme o acesso disponível. Só publique, envie alterações ou crie itens remotos quando autorizado. Confirme o resultado antes de registrar números e links no roadmap.
- **Sound (audiogen)** — Para criar material musical original, use audiogen:generate-audio. Se indisponível, use a síntese local para exemplos originais. Para exercícios de intervalos e tríades que exigem alturas exatas, mantenha o fluxo Web Audio de sound.js. Nunca envie gravações pessoais a plugins sem autorização.
