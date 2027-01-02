# EntreNotas

[Próximas entregas](roadmap-v2.md) · [Histórico até 7.3](ROADMAP.md) · [Dados e serviços opcionais](roadmap-dados.md) · [Fluxo de desenvolvimento](fluxo-desenvolvimento.md) · [Modelos de trabalho](modelos.md)


SPA em português para explorar notas, acordes e posições de instrumentos. React, Vite, Web Audio, Tonal, Pitchy e @tonejs/midi. O modo Pages processa arquivos no navegador. O modo local oferece serviços opcionais.

## Desenvolvimento com TypeScript

A migração é gradual. Os módulos de relações e tríades usam os [tipos musicais](types/music.ts). A análise de áudio, a separação de camadas e a harmonia usam os [contratos da análise](types/analysis.ts). Os workers de análise e alinhamento têm mensagens tipadas. O explorador de tríades, os cards de ferramentas, o alinhamento de cifras, o círculo de quintas, o braço do violão e o professor usam TSX. A revisão de eventos, o editor e a sincronização de cifras, as partituras, as tablaturas Guitar Pro, a digitalização, a busca de metadados, o estado do servidor local e a instalação offline também usam TSX. Execute `npm run typecheck` para conferir TS e TSX sem emitir arquivos. O Vite transpila o código e o `tsx` permite que os testes do Node importem módulos TypeScript. A verificação estrita ainda não cobre o JavaScript legado.

## Uso

Com Node.js 22 ou superior, execute `npm ci` e `npm run dev`. Abra o endereço local do Vite. Para gerar a versão estática use `npm run build`. Para empacotar uma versão autônoma rode `npm run packhtml` e abra `dist/EntreNotas.html`.

O player inicia pausado em um exemplo de Dó maior. Use o título para escolher um dos três estudos ou importe um arquivo. Clique em uma nota para ouvi-la isolada. Use a barra de espaço com o foco fora dos controles para retomar o estudo.

## Área de estudo da versão 7.3

A análise aparece na lateral do computador ou abaixo das 12 notas no celular. Em Horizonte, toque em Mi para ver a terça de Dó maior. Use **Ver explicação completa** para consultar a escala. O guia é independente.

Em **Ferramentas**, escolha um card e use **Voltar às ferramentas** para recolher os controles. No **Explorador de tríades**, escolha uma fundamental no círculo cromático, alterne entre as quatro qualidades e compare o acorde com o arpejo. Use **Seguir estudo** para acompanhar o player novamente.

Para praticar, abra **Exemplos → Praticar → Dó maior e menor**. Selecione Mi e depois Mi♭. O exemplo inclui um MIDI com os dois acordes. **Voltar ao estudo** recupera a posição pausada.

## Galeria de exemplos

Abra **Exemplos** junto ao player. Em **Importar**, toque em Guitar Pro para ver duas posições no violão ou na seta de download para guardar o GP5. Compare com o MusicXML e o MIDI. Em **Praticar**, experimente revisar uma nota alterada ou isolar os graves do WAV. Em **Organizar**, aprenda a salvar o estudo e filtrar a biblioteca.

O botão **Reiniciar** reconstrói o exemplo. **Retomar estudo** recupera a posição pausada. Abrir outra música encerra a demonstração. Os exemplos são locais. Digitalização e identificação externas têm instruções com resultados simulados. O GP5 pode ser regenerado com PyGuitarPro usando `python3 examples/make-gp.py`.

## Área de estudo

- Alterne entre **Notas**, **Cifra**, **Partitura** e **Tablatura**. As três últimas abas dão acesso ao editor de cifras e à importação de MusicXML e Guitar Pro.
- Abra **Guia de estudo** na lateral ou **Guia** no celular. Use **Ouvir a troca** para comparar C e Am. Avance para **Ver no braço** e pratique os dois acordes no último passo. **Voltar ao estudo** recupera o evento na posição pausada.
- **Repetir A–B** marca um trecho. Em **Ferramentas**, revise eventos com a música pausada ou ajuste a mixagem de um áudio analisado. Os atalhos abaixo da sequência levam ao círculo das quintas, ao explorador de tríades, ao CAGED e ao professor.
- Com o Vite em execução, rode `node study.test.mjs` ou `ENGINE=webkit node study.test.mjs` para conferir o guia e o layout.

## Importar e analisar áudio

Escolha **Importar música** e selecione um arquivo do dispositivo. Mantenha a página aberta durante a análise. O botão de cancelar interrompe o worker. Para liberar as gravações da sessão, abra o seletor pelo título do player e use o botão de remover.

- **Notas** mostra alturas simultâneas detectadas pelo Spotify Basic Pitch. O modelo processa janelas sobrepostas de áudio mono a 22.050 Hz com TensorFlow.js em um Web Worker. O mostrador agrupa cerca de 116 ms por atualização, com até seis notas de maior ativação.
- **Acordes** procura tríades maiores, menores e diminutas a cada meio segundo, ponderando duração, intensidade da estimativa e registro grave. Lacunas indicam evidência insuficiente. A posição no braço é sugerida.
- **Ouvir** alterna entre o original estéreo e três aproximações mono. Máscaras espectrais separam ataques percussivos de componentes sustentados, divididos em graves e harmônicos em torno de 160 Hz. As camadas podem conter voz e vários instrumentos. A análise visual permanece sincronizada com a mistura original.
- O modelo, pesos e WebAssembly acompanham o worker. O navegador carrega o worker ao importar áudio. Consulte `public/THIRD-PARTY.txt` para as licenças. Se o modelo falhar, o player tenta a análise monofônica simplificada. Não há servidor para upload de gravações.

## Testes

Com o servidor de desenvolvimento em execução, rode `npm test` em outro terminal. O teste Playwright usa Chromium em `/usr/bin/chromium` por padrão. As variáveis CHROME e URL permitem substituir o executável e o endereço. Os testes usam um microfone simulado, uma tríade MIDI e uma senoide de 440 Hz.

Os testes unitários rodam com `npx tsx --test audio.test.mjs`. Para validar a análise completa, use `MP="/caminho/arquivo.mp3" npm run test:audio` com uma gravação musical de pelo menos 30 segundos. Use `ENGINE=webkit` para o perfil de iPhone com Playwright WebKit instalado. Os perfis móveis simulam os navegadores.

## Limites

- O treino com microfone é monofônico. A análise polifônica exige mais memória e processamento, especialmente em aparelhos móveis. A análise pode omitir passagens complexas, acordes e gravações com ruído. O MIDI permite notas simultâneas. A reprodução sintetizada simplifica o timbre e a articulação.
- A tonalidade de referência é uma estimativa de escala maior. Os nomes das notas usam sustenidos. A análise usa regras de harmonia e as posições sugeridas podem ser parciais. O baixo adapta a formação à sua tessitura.
- A pauta mostra alturas sem valores rítmicos. A tablatura indica posições para violão. A onda dos exercícios e arquivos MIDI é ilustrativa.
- O treino precisa de permissão de microfone e contexto seguro. Prefira localhost ou HTTPS. O conteúdo importado fica na memória da aba.

## GitHub Pages

A publicação usa a pasta `docs` da branch selecionada em **Settings → Pages** no repositório `entrenotas`. O endereço esperado é [JonathanBenicio.github.io/entrenotas/](https://jonathanbenicio.github.io/entrenotas/).

Para atualizar, execute `npm ci` e `npm run pages`. Confira os arquivos gerados em `docs` e inclua as mudanças no commit junto com o código-fonte. O comando gera o site com o prefixo `/entrenotas/` e inclui `.nojekyll`. Para publicar uma versão, selecione a branch correspondente em **Settings → Pages → Deploy from a branch** e escolha **/docs**.

## Modos de execução

O padrão de `npm run dev` é `browser`. Com `VITE_RUNTIME=local npm run dev`, a SPA acompanha as capacidades do servidor pelo proxy de mesma origem em `/api`. A variável privada `API_TARGET` do Vite permite trocar o destino padrão `http://127.0.0.1:8000`. O player continua disponível quando a API cai. Os comandos `npm run pages` e `npm run packhtml` sempre selecionam o navegador. Execute `node runtime.test.mjs` para conferir o isolamento ou `TEST_LOCAL=1 node runtime.test.mjs` no modo local para simular queda e recuperação da API.

## Docker Compose

Use `npm run local` (ou `docker compose up --build`) e acesse http://127.0.0.1:5173. Apenas o nginx escuta na interface local. Ele encaminha `/api` para o FastAPI na rede do Compose. Configure outra porta em `.env` com `WEB_PORT` se necessário. Para encerrar, execute `docker compose down`.

- A instalação básica usa CPU e não exige chaves. `GET /api/health` e `GET /api/capabilities` mostram a saúde e os recursos disponíveis.
- Para testar a fila, envie `{"kind":"note-histogram","notes":[60,64,67]}` com POST para `/api/jobs`. Use GET ou DELETE em `/api/jobs/{id}` para consultar ou cancelar. Até duas tarefas executam em paralelo, oito podem estar ativas e ficam em memória os últimos 64 registros. Nenhum áudio é enviado automaticamente. Rode `docker compose exec api python -m unittest test_jobs`.
- O perfil `audio` usa Demucs e o perfil `omr` é dedicado ao Audiveris. O perfil `llm` usa Ollama e só sinaliza disponibilidade com modelo instalado. O professor oferece esses modelos na versão 6.2.
- Para iniciar um perfil, use por exemplo `docker compose --profile llm up --build`. Consulte o tamanho das imagens e do modelo escolhido antes de baixar. Ollama e modelos podem ocupar vários GB e exigir memória adicional. O Demucs baixa os pesos no primeiro pedido de separação.

## Minha biblioteca

Use **Minha biblioteca** para marcar pontos e salvar a análise e a posição atuais neste navegador. A gravação e as camadas só são guardadas quando a caixa de áudio estiver selecionada. Um estudo sem áudio reproduz as notas com o sintetizador. Associe novamente o arquivo original, com a mesma duração, para ouvir a gravação. O backup JSON guarda as marcações e os eventos sem áudio. Os dados são separados por origem e podem ser removidos ao limpar o navegador.

Com o site rodando, teste com `node library.test.mjs` e `MP="/caminho/do/arquivo.mp3" node library-audio.mjs`. Para selecionar outra URL, use a variável `URL`.

## Cifras

Em **Editar cifra**, cole texto com acordes em linhas próprias ou entre colchetes. Importe TXT ou ChordPro em UTF-8 com até 100 kB. O leitor reconhece título, artista e tom e mantém diretivas desconhecidas no texto. Um link HTTPS é apenas referência. Aplique a edição, toque em um acorde para ouvi-lo e salve o estudo na biblioteca. Valide o fluxo com `node chart-browser.mjs`.

## Partituras de referência

**Importar partitura** associa um MusicXML partwise ou MXL de até 8 MB descompactado ao estudo. Selecione a parte, ajuste o zoom e indique em segundos onde começa a partitura na gravação. O cursor segue o andamento da referência, com 120 BPM na ausência de marcação. Ajustar rubato e diferenças locais exige sincronização adicional. Teste com `node score.test.mjs`. Para validar a revisão com uma resposta simulada do Audiveris, inicie `VITE_RUNTIME=local npm run dev -- --port 5174 --strictPort` e execute `TEST_LOCAL=1 URL=http://localhost:5174 node score.test.mjs`.

## Tablaturas de referência

Abra **Guitar Pro** para ler GP3, GP4 e GP5 de até 5 MB com alphaTab. Escolha uma pista de cordas e navegue entre compassos. A leitura por coluna preserva a afinação da pista e as casas. O braço do player mostra uma posição equivalente na afinação padrão. A reprodução é de alturas, sem ornamentação ou banco de sons. O estudo salvo inclui os dados de tablatura.
Para testar, use PyGuitarPro 0.11 em uma pasta temporária, execute `tests/make-gp.py` a partir dela e rode `GPDIR=/pasta/temporaria node gp.test.mjs` no projeto.

## Pesquisa

No Pages, pesquise na biblioteca ou edite o título e artista manualmente. No modo local, o MusicBrainz recebe o título após confirmação. Para AcoustID, configure `ACOUSTID_KEY` no ambiente do Compose. Confirme o envio à API local (até 32 MB). O FFmpeg com Chromaprint calcula a impressão dos primeiros 120 segundos e a consulta externa envia essa impressão e a duração. A busca é opcional. Escolha um resultado e salve o estudo. Para testes isolados, use `python -m unittest test_identify` em `api/` com httpx instalado e a variável `MP` apontando para um arquivo local.

### Sincronização manual

Aplique a cifra ao estudo e abra **Sincronizar cifra**. Durante a reprodução, toque em **Marcar agora** a cada mudança de acorde. Para corrigir um ponto, selecione a ocorrência e use os botões de 50 ms. **Usar cifra no instrumento** acompanha os acordes marcados. Alterar o texto da cifra limpa as marcações.

Para ensaiar, marque A e depois B com pelo menos 0,25 s de intervalo. Escolha a velocidade no player. Salve o estudo na biblioteca para recuperar as marcações e o trecho. Com a SPA em execução, rode `URL=http://localhost:5173 node sync.test.mjs` para testar esse fluxo.

### Sugestões de tempo

Em **Sincronizar cifra**, escolha **Sugerir tempos (DTW)**. O processamento local compara as classes de altura dos eventos com a cifra na ordem escrita, usando até 12 mil quadros e 512 acordes. Expanda as repetições antes de alinhar. O primeiro acorde começa em zero. Introduções, pausas, acordes repetidos e notas ausentes podem deslocar as sugestões. Ouça cada ponto e confira o desvio em milissegundos em relação às marcas manuais. **Preencher lacunas** conserva os pontos existentes e bloqueia conflitos de ordem. Desfaça antes de sair do estudo ou trocar a transposição.

Na reprodução pausada, abra **Revisar evento** para ajustar o início e usar notas com oitava, uma cifra com sinal de igual ou um hífen para pausa. Salve na biblioteca. As revisões são independentes nas visualizações de notas e acordes e podem ser restauradas.

**Círculo das quintas** segue o evento em reprodução. Explore outra tonalidade maior, ouça o acorde e compare classes de altura com o evento anterior. O cálculo minimiza a soma de distâncias em semitons, sem presumir uma mudança de tom a cada alteração.

No **Mapa do violão**, alterne entre nomes e intervalos e compare uma escala, tríade ou tétrade com o contorno de uma forma maior CAGED. A sugestão de caminho compara até quatro digitações por acorde. A medida de deslocamento é uma aproximação e não modela cada dedo.

O **Professor musical** usa regras locais para sete perguntas. Pause no trecho, escolha a nota em foco quando aplicável e ouça o evento e o exemplo. As respostas partem do tom maior de referência e das notas disponíveis. Confira a análise antes de interpretar a função de um acorde.

## Mesa de mixagem

Ative a mesa e use o player em **Original**. M silencia e S isola uma ou mais pistas. Volte ao original antes de mudar o modo de audição. As camadas do navegador são aproximações espectrais. O alinhamento dos players é aproximado e pode variar por aparelho.

Para separar voz, bateria, baixo e outros no computador use `docker compose --profile audio up --build` em Linux x86-64. Reserve vários GB para a imagem de CPU, aproximadamente 80 MB para o primeiro download do HTDemucs e ao menos 4 GB de RAM livre. Em **Mesa de mixagem**, envie um arquivo de até 32 MB e 10 minutos ao serviço local. O processamento pode demorar vários minutos. Cancelar a espera interrompe a requisição no navegador. O servidor conclui o processo com limite de tempo e limpa os temporários.

Baixe as pistas em ZIP antes de sair do estudo. No celular, abra a mesma gravação e importe o ZIP na mesa. As pistas compartilham a origem em zero. Use o backup JSON da biblioteca para transportar as marcações. Para analisar só uma pista, extraia o MP3 correspondente e importe-o no player.

Na avaliação com PyTorch 2.6 e ONNX opset 17, a conversão direta do HTDemucs parou na STFT complexa. O teste isolado do ONNX Runtime Web em WASM mediu apenas multiplicação de máscaras, sem inferência do modelo. Por isso o Pages mantém o método leve e aceita as pistas já processadas.

## Digitalização local

Em Linux x86-64, execute `docker compose --profile omr up --build`. A imagem instala Audiveris 5.11.0, com download de aproximadamente 78 MB e memória Java limitada a 2 GB. Em **Importar partitura**, abra **Digitalizar com Audiveris local**. Envie um PDF, PNG ou JPEG de partitura impressa. Confira as partes, os compassos e o MusicXML antes de associar. A validação estrutural não verifica a exatidão das notas. Use **Baixar MusicXML** para levar o resultado ao Pages. O motor aceita uma conversão por vez e um arquivo de saída de até 8 MB.

Para desenvolvimento sem Docker, defina `ENGINE=omr` e `AUDIVERIS` com o caminho do executável e inicie o FastAPI na porta 8002. Use Vite local e execute `SCAN=/caminho/partitura.png LOCAL=http://127.0.0.1:5173 URL=http://127.0.0.1:4390/entrenotas/ node scan.test.mjs` com o build do Pages servido na segunda URL.

## Professor com IA opcional

O modo padrão usa as regras da aplicação. Abra **Professor musical → Configurações de IA** e escolha um nível. Ao preparar a prévia, o trecho fica fixo. Confira a pergunta, as notas e a regra antes de enviar. A IA pode errar. O professor por regras continua disponível mesmo que a solicitação falhe.

- **Pages e OpenRouter** — Insira uma chave pessoal exclusiva e revogável. A chave fica somente em memória enquanto o professor está aberto. Desconecte para cancelar e descartar. Só o botão de envio faz a chamada direta ao serviço com uma das rotas gratuitas disponíveis. O provedor externo recebe a prévia e a solicitação consome a cota da conta.
- **Servidor e OpenRouter** — Defina `AI_PROVIDER=openrouter` e `OPENROUTER_API_KEY` ou `openrouterkey` no .env privado do Compose. Recrie a API ao mudar as variáveis. Nunca use prefixo VITE para segredos. A chave em maiúsculas tem prioridade. A API aceita somente as três rotas gratuitas listadas na interface.
- **Servidor e Ollama** — Defina `AI_PROVIDER=ollama`, rode `docker compose --profile llm up -d --build` e depois `docker compose exec llm ollama pull qwen2.5:0.5b`. O modelo padrão ocupa cerca de 400 MB além da imagem. Para outro modelo instalado, ajuste `OLLAMA_MODEL`.
- **WebLLM experimental** — Requer WebGPU com suporte a f16 e cerca de 1 GB de memória gráfica. Os pesos não são publicados. Na mesma origem da aplicação, disponibilize os arquivos do pacote `mlc-ai/Qwen2.5-0.5B-Instruct-q4f16_1-MLC` em `models/resolve/main/` e o binário compatível `v0_2_87/base/Qwen2-0.5B-Instruct-q4f16_1_cs1k-webgpu.wasm` da biblioteca MLC em `models/model.wasm`. Em desenvolvimento use a pasta public. Os arquivos de modelos estão excluídos do Git e da imagem Docker. Sem esses arquivos, mantenha as regras ou escolha outro provedor. A execução local do modelo pode manter pesos em cache no aparelho.

Para os testes use `node ai.test.mjs` no modo navegador e `python3 -m unittest test_tutor` em api. As requisições externas são simuladas e nenhuma chave real é necessária.

## Instalar e estudar offline

Use o build de produção em HTTPS ou em localhost. A versão de desenvolvimento do Vite e o arquivo HTML independente não registram o service worker. Abra **Instalação e modo offline** no final da página e aguarde **Pronto para uso offline** antes de desligar a rede. Instale pelo navegador ou pela opção de adicionar à tela inicial no iOS.

O primeiro acesso transfere cerca de 14 MB de arquivos estáticos antes da compressão, incluindo o modelo de análise, as bibliotecas do editor e o código de IA. Os pesos opcionais do WebLLM são separados. O cache aceita apenas os arquivos listados no build da aplicação. Não armazena gravações, o conteúdo da biblioteca, chaves ou respostas de API. O navegador pode remover dados por falta de espaço. Faça backup dos estudos importantes.

**Limpar cache do aplicativo** remove o registro offline e os arquivos estáticos desse escopo. O IndexedDB da biblioteca permanece. Reabra com internet para ativar novamente. Uma versão nova usa outro cache. Recarregue a página para carregar a interface nova.

Execute `npm run pages` e `npm run test:pwa`. Com `MP` apontando para um arquivo local, o teste inclui análise de áudio com a rede desligada.


### Professor com OpenRouter na 7.2

Escolha o roteador automático, Gemma ou Nemotron. Confira a prévia antes de enviar. O app pede 1.536 tokens com raciocínio desativado. Respostas vazias ou truncadas pelo limite podem consumir uma segunda consulta dentro dos 50 segundos totais. A resposta exibe o modelo, o tempo e formatação Markdown segura. As regras locais continuam disponíveis se o serviço estiver indisponível. A lista de modelos gratuitos pode variar no OpenRouter.

Com a SPA em execução, use `node gallery.test.mjs` e `node ai.test.mjs`. Para o servidor, execute `python3 -m unittest test_tutor` em `api/`. Os testes automatizados de IA simulam os provedores.
