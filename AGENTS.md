# EntreNotas

Responda em português do Brasil. Consulte README.md e ROADMAP.md para entender o fluxo atual. Preserve o processamento local das gravações e a compatibilidade com React, Vite e GitHub Pages em /entrenotas/.

## Como interpretar cada pedido

Consulte também [roadmap-v2.md](roadmap-v2.md) para as prioridades atuais e [fluxo-desenvolvimento.md](fluxo-desenvolvimento.md) para o processo. Para decisões atualizadas, o v2 prevalece sobre o plano original. A 7.3 usa IndexedDB. A biblioteca futura no Supabase começa vazia, sem migração de estudos antigos. Consulte [roadmap-dados.md](roadmap-dados.md) para telemetria e consentimento. A experiência visitante continua local.

Reconheça a intenção pelo pedido em linguagem natural e selecione o modelo em [modelos.md](modelos.md). Preencha com o contexto disponível. Não exija palavras-chave, @menções ou preenchimento manual. Pedidos de descoberta, planejamento, revisão e protótipo terminam na entrega pedida. Só altere o aplicativo quando a tarefa incluir implementação.

A seleção abaixo orienta sessões do Codex neste repositório. Ao identificar um gatilho, use a capacidade pertinente disponível dentro do escopo autorizado. Consulte a habilidade correspondente antes de usar o plugin. Evite chamadas redundantes. Se uma integração estiver ausente, escolha a alternativa local e registre o impacto. Não declare uma operação concluída sem confirmação.

- **Planejamento e manutenção** — Consulte Linear para a fila EntreNotas e GitHub para issues, branches e PRs relacionados. Quando solicitado o registro, procure duplicatas antes de criar ou atualizar. Use o template EntreNotas de Descoberta, Entrega ou Defeito. Os formulários do GitHub acolhem relatos externos. Vincule o relato a uma tarefa existente em vez de copiar a fila. Guarde ideias em avaliação no Notion. A entrada no Linear exige aprovação explícita do trabalho.
- **Dados, acesso ou custo** — Use Supabase em modo de leitura para identificar projeto e esquema. Confira as orientações de Postgres, RLS e visibilidade na API. Para alternativas de banco, avalie Neon apenas diante de uma limitação concreta ou pedido de comparação. Não duplique os dados.
- **Ambiente, erros e validação** — Use Cloud Environment e terminal para reproduzir o problema. Use Browser para jornadas interativas e Video Understanding para gravações fornecidas para esse fim. Execute os testes pertinentes. Se a tarefa incluir trabalho remoto, use Codex Tasks. Use Goals para metas persistentes solicitadas e multiagente somente com autorização específica para delegar.
- **Exploração visual** — Além das regras abaixo, use Visualize para mapas e comparações interativas. Se for necessário testar um protótipo funcional isolado, use Lovable com dados fictícios e saldo gratuito confirmado. Prefira uma única ferramenta de prototipação por etapa.
- **Hospedagem** — Priorize GitHub Pages. Para avaliar prévias de PR consulte Netlify, para demonstrações independentes consulte Sites e para comparar hospedagem do frontend consulte Vercel. Compare Railway e Render ao avaliar uma API remota. Use os recursos de leitura primeiro. A avaliação não cria projetos, builds pagos ou publicações.
- **Documentação e pesquisa** — Use Markdown no repositório. Para material existente no Drive, Notion ou ChatGPT Space, consulte o serviço de origem. Use Document Control em sessões conectadas e a habilidade de Docs, Sheets, Slides, documentos, PDF, planilhas ou apresentações conforme o formato solicitado. Não replique fontes entre serviços.
- **Divulgação e mídia** — Para uma campanha use Creative Production. Para animação ou vídeo use Open Design/OpenMotion. Para uma imagem utilize geração de imagens. Para música siga a regra Sound abaixo. Para entrevistas e agenda use Calendar, Contacts ou Gmail apenas na tarefa de comunicação correspondente.
- **Recorrência e acesso** — Use Automações para revisões agendadas, pesquisando as existentes antes de cadastrar. Use Plugin Management para lacunas de integração ou permissões. Integrações de uso pessoal sem relação com o desenvolvimento ficam fora do fluxo.

Respeite a autorização dada no pedido. Não contrate planos, consuma créditos pagos, publique, altere permissões, envie mensagens, envie arquivos pessoais ou execute migrações sem autorização correspondente. Para saldo desconhecido, use alternativa local antes de iniciar geração potencialmente cobrada. Nunca exponha segredos. Em tarefas públicas, mantenha dados privados de painéis e links internos fora do conteúdo.

## Continuidade automática do EntreNotas

- Ao retomar o projeto, consulte o contexto do EntreNotas no ai-memory quando disponível e confira o estado nas fontes originais. Use o [fluxo de conhecimento](fluxo-desenvolvimento.md#conhecimento-e-continuidade) e o [modelo de registro](modelos.md#registro-de-conhecimento).
- Durante conversas relevantes no repositório, registre automaticamente no Notion do Jonathan novas hipóteses, pesquisas, feedbacks, alternativas, justificativas e decisões. Faça isso antes da resposta final, sem exigir menção ao plugin. Respeite pedidos para manter um assunto fora dos registros.
- Confirme a conexão Jonathan e a página raiz EntreNotas com a base interna “Ideias, discussões, pesquisas e decisões”. Verifique o projeto pelos links do repositório. Restrinja toda escrita a essa base e às páginas do EntreNotas. Se o destino for ambíguo, suspenda a escrita e indique a pendência.
- Pesquise chave, assunto, sinônimos e vínculos antes de criar. Atualize o mesmo registro com o que mudou, preserve o histórico e confira a gravação. Registre somente sínteses seguras, sem transcrições integrais, anexos privados, gravações, credenciais ou dados pessoais.
- Use Linear para execução aprovada e GitHub para código, issues técnicas, PRs e CI/CD. Mantenha planos e documentação técnica em Markdown versionado. Ao concluir, atualize o contexto do EntreNotas no ai-memory se disponível e autorizado. Informe qualquer falha de persistência.

## Seleção automática de plugins

A cada tarefa, confira as ferramentas disponíveis e use as integrações pertinentes sem esperar uma menção do usuário. Leia as instruções da habilidade escolhida antes de usá-la. Se faltar uma integração, siga a alternativa indicada e informe qualquer limitação que afete o resultado.

- **Product Design** — Para avaliar um fluxo, use product-design:audit. Para explorar soluções, use product-design:ideate. Sem o plugin, examine a interface em desktop e celular, incluindo navegação por teclado, foco visível, contraste e áreas de toque.
- **Brilliant Design** — Ao propor um novo layout ou interação, use o plugin para prototipar antes de implementar. Se indisponível, use a exploração visual do Product Design ou um protótipo local. Compare as propostas pela facilidade de concluir a tarefa.
- **Context7** — Para dúvidas de API, identifique a versão no package-lock.json e consulte a documentação correspondente. Como alternativa, use a documentação oficial e os tipos instalados.
- **GitHub** — Ao trabalhar com issues, branches ou pull requests, confira o estado remoto em JonathanBenicio/entrenotas. Pesquise duplicatas antes de criar issues. Se necessário, use gh ou Git conforme o acesso disponível. Só publique, envie alterações ou crie itens remotos quando autorizado. Confirme o resultado antes de registrar números e links no roadmap.
- **Sound (audiogen)** — Para criar material musical original, use audiogen:generate-audio. Se indisponível, use a síntese local para exemplos originais. Para exercícios de intervalos e tríades que exigem alturas exatas, mantenha o fluxo Web Audio de sound.js. Nunca envie gravações pessoais a plugins sem autorização.

## Aplicação e validação

Em um redesenho de Ferramentas, avalie se o título, o exemplo e a área clicável de cada card deixam a ação clara. No explorador de tríades, confira se o guia, o diagrama, os instrumentos e o áudio representam a mesma fundamental, terça e quinta. Ofereça alternativas por teclado e indique as funções das notas também por texto.

Para mudanças na aplicação, use Node.js 22 ou superior. Instale com `npm ci` quando necessário. Use TypeScript estrito para novos módulos e execute `npm run typecheck` antes dos testes. Inicie `npm run dev -- --strictPort` na porta 5173 e execute `npm test` em outro terminal. Para mudanças de interface, rode também `node mobile.mjs`. Valide a distribuição com `npm run build`. Reserve `npm run pages` para atualizações intencionais de docs/. Para mudanças apenas na documentação, revise o texto e os comandos citados.
