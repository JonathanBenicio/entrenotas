# EntreNotas

Responda em português do Brasil. Consulte README.md e ROADMAP.md para entender o fluxo atual. Preserve o processamento local das gravações e a compatibilidade com React, Vite e GitHub Pages em /entrenotas/.

## Seleção automática de plugins

A cada tarefa, confira as ferramentas disponíveis e use as integrações pertinentes sem esperar uma menção do usuário. Leia as instruções da habilidade escolhida antes de usá-la. Se faltar uma integração, siga a alternativa indicada e informe qualquer limitação que afete o resultado.

- **Product Design** — Para avaliar um fluxo, use product-design:audit. Para explorar soluções, use product-design:ideate. Sem o plugin, examine a interface em desktop e celular, incluindo navegação por teclado, foco visível, contraste e áreas de toque.
- **Brilliant Design** — Ao propor um novo layout ou interação, use o plugin para prototipar antes de implementar. Se indisponível, use a exploração visual do Product Design ou um protótipo local. Compare as propostas pela facilidade de concluir a tarefa.
- **Context7** — Para dúvidas de API, identifique a versão no package-lock.json e consulte a documentação correspondente. Como alternativa, use a documentação oficial e os tipos instalados.
- **GitHub** — Ao trabalhar com issues, branches ou pull requests, confira o estado remoto em JonathanBenicio/entrenotas. Pesquise duplicatas antes de criar issues. Se necessário, use gh ou Git conforme o acesso disponível. Só publique, envie alterações ou crie itens remotos quando autorizado. Confirme o resultado antes de registrar números e links no roadmap.
- **Sound (audiogen)** — Para criar material musical original, use audiogen:generate-audio. Se indisponível, use a síntese local para exemplos originais. Para exercícios de intervalos e tríades que exigem alturas exatas, mantenha o fluxo Web Audio de sound.js. Nunca envie gravações pessoais a plugins sem autorização.

## Aplicação e validação

Em um redesenho de Ferramentas, avalie se o título, o exemplo e a área clicável de cada card deixam a ação clara. No explorador de tríades, confira se o guia, o diagrama, os instrumentos e o áudio representam a mesma fundamental, terça e quinta. Ofereça alternativas por teclado e indique as funções das notas também por texto.

Para mudanças na aplicação, use Node.js 22 ou superior. Instale com `npm ci` quando necessário. Inicie `npm run dev -- --strictPort` na porta 5173 e execute `npm test` em outro terminal. Para mudanças de interface, rode também `node mobile.mjs`. Valide a distribuição com `npm run build`. Reserve `npm run pages` para atualizações intencionais de docs/. Para mudanças apenas na documentação, revise o texto e os comandos citados.
