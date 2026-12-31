# EntreNotas

SPA em português para explorar notas, acordes e posições de instrumentos. React, Vite, Web Audio, Tonal, Pitchy e @tonejs/midi. Todo processamento acontece no navegador.

## Uso

Com Node.js 22 ou superior, execute `npm ci` e `npm run dev`. Abra o endereço local do Vite. Para gerar a versão estática use `npm run build`. Para empacotar uma versão autônoma rode `npm run packhtml` e abra `dist/EntreNotas.html`.

O player inicia pausado em um exemplo de Dó maior. Use o título para escolher um dos três estudos ou importe um arquivo. Clique em uma nota para ouvi-la isolada. Use a barra de espaço com o foco fora dos controles para retomar o estudo.

## Testes

Com o servidor de desenvolvimento em execução, rode `npm test` em outro terminal. O teste Playwright usa Chromium em `/usr/bin/chromium` por padrão. As variáveis CHROME e URL permitem substituir o executável e o endereço. Os testes usam um microfone simulado, uma tríade MIDI e uma senoide de 440 Hz.

## Limites

- O áudio usa detecção de altura monofônica no primeiro canal. A análise pode omitir passagens complexas, acordes e gravações com ruído. O MIDI permite notas simultâneas. A reprodução sintetizada simplifica o timbre e a articulação.
- A tonalidade de referência é uma estimativa de escala maior. Os nomes das notas usam sustenidos. A análise usa regras de harmonia e as posições sugeridas podem ser parciais. O baixo adapta a formação à sua tessitura.
- A pauta mostra alturas sem valores rítmicos. A tablatura indica posições para violão. A onda dos exercícios e arquivos MIDI é ilustrativa.
- O treino precisa de permissão de microfone e contexto seguro. Prefira localhost ou HTTPS. O conteúdo importado fica na memória da aba.

## GitHub Pages

A publicação usa a pasta `docs` da branch `main` no repositório `entrenotas`. O endereço esperado é [JonathanBenicio.github.io/entrenotas/](https://jonathanbenicio.github.io/entrenotas/).

Para atualizar, execute `npm ci` e `npm run pages`. Confira os arquivos gerados em `docs` e inclua as mudanças no commit junto com o código-fonte. O comando gera o site com o prefixo `/entrenotas/` e inclui `.nojekyll`. Na primeira publicação, selecione **Settings → Pages → Deploy from a branch → main → /docs** e salve.
