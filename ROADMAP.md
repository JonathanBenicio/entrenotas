# EntreNotas • Roadmap para GitHub Pages e servidor local

[Próximas entregas após a 7.3](roadmap-v2.md) · [Dados e serviços opcionais](roadmap-dados.md)

Este documento registra o histórico até a 7.3. As prioridades futuras e a decisão sobre a biblioteca seguem o roadmap v2.

**Objetivo** — Abrir uma gravação no celular, importar uma cifra ou partitura, corrigir o que o detector errou e retomar o estudo no dia seguinte. Manter o custo recorrente de infraestrutura em **R$ 0** com o repositório público, o endereço gratuito do Pages e processamento local.

## Situação na branch version/7.3

A [branch cumulativa](https://github.com/JonathanBenicio/entrenotas/tree/version/7.3) reúne as implementações de 2.0 a 7.3 a partir de `e8f311e`. O Pages usa a pasta `docs` da branch selecionada para publicação. A tabela de entregas indica as issues de cada versão. As concluídas incluem o relatório de testes. Os resultados com MP3 medem funcionamento e cobertura, sem referência musical anotada para avaliar exatidão.

- **Validação física pendente** — A [issue #1](https://github.com/JonathanBenicio/entrenotas/issues/1) exige Android e iPhone reais. Chromium e WebKit com perfis móveis não suprem esse critério. O roteiro está em [Validação em aparelhos](VALIDACAO-MOVEL.md).
- **Navegador** — Análise, biblioteca, referências, sincronização, revisões, teoria, mapa CAGED, professor por regras e cache offline. A separação neural requer importar pistas ou usar o servidor. WebLLM requer WebGPU e pesos na mesma origem.
- **Computador** — API e perfis opcionais para Demucs, Audiveris e Ollama. Os motores de áudio e digitalização foram testados no host. As imagens completas dos perfis precisam de validação conjunta em uma máquina com espaço para todas as dependências.
- **Futuro** — Medir tempo, memória e bateria em aparelhos reais, ampliar a calibração com referências anotadas e avaliar a execução de modelos no navegador. Coleta de dados fica em um plano separado, desativada por padrão.

## Uma SPA, dois modos de execução

**Decisão de arquitetura** — Manter uma interface React e um formato de estudo. O build define se a SPA pode usar o servidor local. Quando puder, a API informa quais recursos estão prontos. Consulte o [README](README.md) para os comandos e os limites de cada modo.

| Recurso | GitHub Pages · `browser` | Computador · `local` |
|---|---|---|
| Entrada | `npm run pages` gera arquivos estáticos em `docs` | `docker compose up --build` inicia a interface e a API em um comando |
| Áudio | Basic Pitch em Web Worker e camadas aproximadas | Mesmo fluxo, com opção de separar instrumentos com Demucs |
| Cifras, partitura e tablatura | Importação e edição no navegador | Mesmo editor, com digitalização adicional via Audiveris |
| Professor | Regras locais, WebLLM em avaliação e OpenRouter opcional com chave do usuário | Regras, Ollama local ou OpenRouter opcional pela API |
| Biblioteca | IndexedDB no dispositivo | IndexedDB na origem local e cache de modelos em volume Docker |
| Sem conexão | Estudos salvos e regras locais com o cache da PWA pronto. OpenRouter exige internet | Processamento local após baixar imagens e modelos. OpenRouter e buscas externas ficam indisponíveis |

A biblioteca de `localhost` é independente da biblioteca de `github.io`. Exportar e importar estudos entre os modos com o mesmo esquema versionado, incluindo arquivo de áudio somente por escolha do usuário.

### 2.0A • Configuração e isolamento do Pages

- Usar `VITE_RUNTIME=browser|local`. Ausência da variável seleciona `browser`. Valor inválido deve interromper o build com mensagem clara.
- No comando `npm run pages`, fixar `browser` na configuração Vite para o modo `pages`, inclusive quando o ambiente do desenvolvedor definir `local`. Manter a base `/entrenotas/`. O HTML independente também usa `browser`.
- O Pages funciona sem servidor próprio e nunca consulta `localhost` ou `/api`. A única integração de IA externa prevista é o OpenRouter, ativado pelo usuário a cada sessão. Carregar scripts, pesos e fontes da própria publicação. Links de referência abrem externamente por ação do usuário.
- Preservar `npm run dev` como opção leve para testar o modo navegador. O atalho local completo será `npm run local`, executando Docker Compose com `VITE_RUNTIME=local` configurado no serviço web.
- **Aceite** — Gerar o Pages com a variável de shell em `local`, desligar o Docker e testar importação, reprodução e teoria. Sem ativação explícita, verificar que a SPA só solicita arquivos da própria publicação. Rejeitar builds que contenham a chave de teste ou tentem acessar o servidor local.

### 2.0B • Servidor local com Docker Compose

1. Criar `compose.yaml`, Dockerfiles, `.dockerignore` e `.env.example` sem credenciais. Ignorar arquivos privados no Git e no contexto de build. Basear a primeira versão em CPU, com GPU opcional.
2. Iniciar `web` e `api` por padrão. Expor apenas a interface em `127.0.0.1:5173`. Encaminhar `/api` pela mesma origem para FastAPI na rede interna. O navegador chama a API com caminhos relativos. O acesso do celular pela rede doméstica fica para outra etapa.
3. Implementar `GET /api/health` e `GET /api/capabilities`. Uma ferramenta só aparece como disponível após a verificação do serviço e de seus modelos. Se a API falhar, exibir “Modo navegador” e manter o estudo aberto.
4. Adicionar [perfis do Compose](https://docs.docker.com/compose/how-tos/profiles/) para os componentes pesados. O perfil `audio` habilita Demucs, `omr` habilita Audiveris e `llm` inicia Ollama. Permitir ativação persistente com `COMPOSE_PROFILES=audio,omr,llm` no ambiente local. Mostrar espaço e requisitos estimados antes do download dos modelos.
5. Para tarefas longas, criar `POST /api/jobs`, acompanhar progresso em `GET /api/jobs/{id}` e cancelar com `DELETE /api/jobs/{id}`. Limitar concorrência, limpar temporários em conclusão, falha ou cancelamento e manter apenas modelos no volume persistente por padrão.
6. **Aceite** — Partindo de uma máquina com Docker Compose e sem chaves, iniciar os serviços básicos, desligar a API durante um estudo e verificar a recuperação. Testar cada perfil isoladamente e encerrar com `docker compose down` sem apagar estudos.

### Professor musical e OpenRouter

As regras de teoria musical funcionam sem internet. O OpenRouter é opcional nos dois modos. A chave vem de uma fonte diferente em cada modo.

#### GitHub Pages • Chave do próprio usuário

1. Em **Professor → Configurações → OpenRouter**, o usuário informa sua [chave pessoal](https://openrouter.ai/settings/keys) em um campo mascarado. Explicar que os pedidos usam a cota da conta dele. Recomendar uma chave exclusiva e revogável para o EntreNotas.
2. Guardar a chave apenas na memória da aba. Limpar o campo após a leitura e oferecer **Desconectar** para cancelar pedidos pendentes e descartar a chave. Recarregar ou fechar a página exige digitá-la novamente. Excluir a chave de armazenamento local, IndexedDB, cookies, cache da PWA, URLs, exportações, mensagens de erro e logs.
3. Mostrar a pergunta e o contexto musical antes de cada envio. Somente ao tocar em **Enviar ao OpenRouter**, chamar diretamente `POST https://openrouter.ai/api/v1/chat/completions` por HTTPS com `Authorization: Bearer <chave>`. Restringir a chamada a esse destino, sem redirecionamentos ou intermediários. Não enviar a chave no texto da conversa.
4. Informar que a chave fica acessível ao código em execução na aba e que o OpenRouter e o provedor escolhido por ele processam o conteúdo enviado. Evitar scripts externos e exibir texto importado e respostas sem interpretar HTML arbitrário.

**Aceite no Pages** — Com Docker desligado, simular uma chave descartável e interceptar a requisição. Conferir destino, modelo, cabeçalho e corpo. Cancelar a prévia não gera tráfego. Após desconectar ou recarregar, verificar que nenhuma chave foi persistida e que a interface voltou às regras locais.

#### Computador • Chave no servidor

A configuração abaixo pertence exclusivamente à API local.

```dotenv
AI_PROVIDER=rules
OPENROUTER_API_KEY=
```

- **Regras** — `AI_PROVIDER=rules` como padrão. Explicar graus, intervalos, tensões e movimentos de vozes sem conta.
- **Ollama** — `AI_PROVIDER=ollama` com perfil `llm`. Executar o modelo no computador do usuário.
- **OpenRouter local** — Com `AI_PROVIDER=openrouter`, a SPA chama `POST /api/tutor`. Apenas o FastAPI lê `OPENROUTER_API_KEY` ou, na ausência dela, `openrouterkey` e autentica a solicitação externa. A chave do servidor jamais é devolvida ao navegador.

#### Regras comuns aos dois modos

- **Custo** — O padrão é [openrouter/free](https://openrouter.ai/openrouter/free). A 7.2 permite selecionar também Gemma 4 26B ou Nemotron 3.5 Super VL nas rotas `:free`. Não habilitar troca automática para modelos pagos. A disponibilidade e os [limites do serviço](https://openrouter.ai/docs/api/reference/limits) podem mudar.
- **Privacidade** — Indicar que a resposta usa um provedor externo e mostrar o trecho de contexto antes do envio. Enviar apenas a pergunta e dados musicais selecionados, como tonalidade e acordes. Excluir arquivos, gravações, letras, nomes de arquivos e histórico da biblioteca. Não registrar chaves nem conteúdo das perguntas em logs.
- **Aceite** — Simular chave ausente, erro de autenticação, limite de requisições e tempo esgotado. Em todos os casos, oferecer resposta por regras, sem cobranças ou troca silenciosa de provedor. Testar também o modo offline e o bloqueio por CORS. No modo local, verificar que a chave do servidor não aparece nas respostas da API.

### 7.2 • Galeria de exemplos e professor musical

Acesse **Exemplos** para abrir um estudo temporário ou baixar o material. O exercício Duas formas compara as tríades de Dó maior e Lá menor. A galeria organiza a prática em três grupos.

- **Importar** — WAV, MIDI, ChordPro, MusicXML, MXL e Guitar Pro 5. A demonstração de digitalização apresenta o resultado já convertido.
- **Praticar** — Instrumentos, repetição A–B, sincronização, revisão, mixagem, círculo das quintas, CAGED e professor. Reiniciar gera um novo exemplo. Retomar estudo recupera a música pausada na posição anterior.
- **Organizar** — Biblioteca, filtro, identificação, modo offline e orientação para as aulas. Serviços externos têm demonstrações identificadas, sem envio automático.

O professor solicita até 1.536 tokens ao OpenRouter com raciocínio desativado. Para respostas vazias ou interrompidas pelo limite, repete o mesmo pedido uma vez dentro do prazo total de 50 s. A prévia avisa que pode haver duas consultas. A interface exibe modelo, duração e Markdown limitado a texto formatado. Sem HTML ativo, imagens ou links clicáveis. Erros de acesso, cota, modelo e tempo mantêm a explicação por regras disponível.

### 7.3 • Análise na tela principal, ferramentas e tríades (implementada)

A implementação da 7.3 parte de `400c864` na `version/7.2`. A prioridade é conseguir ver o que está soando e experimentar uma mudança no acorde sem perder a posição na música.

1. **[Análise na tela principal](https://github.com/JonathanBenicio/entrenotas/issues/22)** — No computador, mostrar a análise na lateral desde o início. No celular, exibir um resumo logo abaixo das 12 notas. Ao tocar em Mi, mostrar seu nome e sua relação com o acorde ou o tom. O guia continua disponível em uma ação separada.
2. **[Ferramentas em cards](https://github.com/JonathanBenicio/entrenotas/issues/23)** — Dar a cada ferramenta um título, uma frase de uso, uma ação clara e um exemplo. Abrir os controles em largura completa. No celular, usar uma coluna. Preservar o estado da ferramenta ao recolher.
3. **[Explorador de tríades](https://github.com/JonathanBenicio/entrenotas/issues/24)** — Reaproveitar a interação do círculo das quintas. No novo círculo, ordenar as notas por semitom para visualizar as distâncias. Ligar fundamental, terça e quinta. Comparar tríades maiores, menores, diminutas e aumentadas, ouvi-las juntas ou nota a nota e conferir as posições no piano e no violão.

**Exercício guiado** — Abrir Dó maior na galeria. Ouvir Dó, Mi e Sol. Mover Mi para Mi♭ e ouvir Dó menor. O guia explica como a terça mudou de quatro para três semitons, mantendo a fundamental e a quinta. Permitir repetir e voltar à música.

**Validação** — Conferir as 48 combinações de fundamental e qualidade. Testar a interface em 320, 390, 768 e 1366 px, com teclado, toque, zoom e foco visível. Repetir os testes de reprodução, análise e mixagem com os dois MP3 de referência. Manter o fluxo disponível no Pages, offline com o cache pronto e no modo local, sem exigir IA.

**Testes da 7.3** — `npm test` cobre as 48 tríades, inversões, análise, guia e atalhos. `node gallery.test.mjs` confere os exemplos e a persistência de solo e volume ao recolher a mesa. Na rota `/entrenotas/`, o guia e os atalhos passaram no Chromium. O teste de PWA confirmou o uso offline e a atualização do cache preservando a biblioteca. Dois MP3 sintéticos de 15 e 20 segundos passaram em análise, reprodução por camada, solo, volume e retorno ao original. Os dois MP3 de referência também passaram em cancelamento e reimportação, análise, reprodução nas quatro camadas, alternância entre notas e acordes e controles da mesa.

| Referência | Duração | Tempo de análise | Trechos com notas simultâneas |
|---|---:|---:|---:|
| MP3 01 | 88,76 s | 9,08 s | 78,29 s |
| MP3 03 | 211,77 s | 18,08 s | 168,68 s |

Medições de `test-audio.mjs` no Chromium com perfil Pixel 5, usando o pacote da 7.3 servido em `/entrenotas/`. A cobertura indica quanto tempo o detector marcou como polifônico. A precisão musical exige referência anotada. A validação em Android e iPhone físicos segue na [issue #1](https://github.com/JonathanBenicio/entrenotas/issues/1).

#### Apoio dos plugins do chat

| Recurso | Uso sugerido na 7.3 |
|---|---|
| Product Design | Revisar a hierarquia da análise, a legibilidade e os alvos de toque nos fluxos de celular e computador. |
| Brilliant Design | Comparar propostas visuais dos cards e do diagrama de tríades antes de programar a interação. |
| Context7 | Consultar a documentação de React e das bibliotecas musicais ao implementar a seleção de notas e a grafia dos intervalos. |
| GitHub | Acompanhar as três issues e registrar os testes de cada entrega. |

Esses recursos apoiam o desenvolvimento. A SPA continua independente dos plugins. Usar Playwright para testar as interações e manter a validação em aparelhos físicos na [issue #1](https://github.com/JonathanBenicio/entrenotas/issues/1).

## Sequência de entregas

A versão 1.0 é a base histórica. As versões seguintes têm branches próprias e acumulam as alterações da etapa anterior.

| Versão | Entrega | Como validar antes de avançar | Custo previsto |
|---|---|---|---|
| 1.0 • Instrumentos e teoria musical | Explorar notas, instrumentos e funções harmônicas | Conferir o player e os instrumentos no site publicado. | R$ 0 |
| [2.0](https://github.com/JonathanBenicio/entrenotas/issues/1) • Polifonia estável | Importar, cancelar, alternar entre notas e acordes e ouvir camadas | Testar uma gravação de 3 min em Android e iPhone reais. Registrar tempo, falhas e consumo de memória quando disponível. Cancelar e importar de novo sem travar. Comparar tríades detectadas com uma referência conhecida e registrar erros. | R$ 0 |
| [2.0A](https://github.com/JonathanBenicio/entrenotas/issues/2) • Modos | Selecionar navegador ou servidor pela configuração | Testar o build do Pages isolado e o modo local com API simulada. | R$ 0 |
| [2.0B](https://github.com/JonathanBenicio/entrenotas/issues/3) • Docker | Subir SPA e FastAPI com um comando | Verificar saúde, recursos disponíveis e funcionamento com a API desligada. | R$ 0 |
| [2.1](https://github.com/JonathanBenicio/entrenotas/issues/4) • Biblioteca local | Salvar análise, marcações e posição do player. Áudio opcional. Exportar e restaurar o estudo | Fechar a aba e reabrir sem repetir a análise. Testar falta de espaço, exclusão, restauração e associação manual do áudio. | R$ 0 |
| [2.2](https://github.com/JonathanBenicio/entrenotas/issues/5) • Importação e editor de cifras | Colar texto, importar TXT ou ChordPro, editar e associar links | Preservar acordes invertidos, sétimas, acidentes e o texto original. | R$ 0 |
| [2.3](https://github.com/JonathanBenicio/entrenotas/issues/6) • Transposição e digitações | Transpor o tom, simular capotraste e comparar digitações | Exibir forma tocada e som resultante. Desfazer sem perder o original. | R$ 0 |
| [3.0](https://github.com/JonathanBenicio/entrenotas/issues/7) • Partituras | Abrir MusicXML e MXL, escolher parte, ampliar e seguir compassos com o cursor | Validar pausas, durações, acidentes, mudanças de andamento e repetições em exemplos autorizados. Permitir corrigir o alinhamento com a gravação. | R$ 0 |
| [3.1](https://github.com/JonathanBenicio/entrenotas/issues/8) • Tablaturas | Experimentar Guitar Pro com alphaTab. Preservar afinação, cordas e casas registradas no arquivo | Testar GP3, GP4 e GP5 separadamente. Anunciar somente formatos validados. Confirmar licenças dos recursos distribuídos. | R$ 0 |
| [3.2](https://github.com/JonathanBenicio/entrenotas/issues/9) • Pesquisa e identificação musical | Pesquisa opcional no servidor local com MusicBrainz e Chromaprint + AcoustID | Confirmar envio externo de metadados ou impressão digital. Permitir preenchimento manual sem conexão. | R$ 0 |
| [4.0](https://github.com/JonathanBenicio/entrenotas/issues/10) • Sincronização manual | Tocar em cada acorde no momento certo, ajustar marcações, repetir trecho A–B e reduzir velocidade | Sincronizar oito compassos, corrigir um ponto, buscar no áudio e reabrir. Manter alinhamento do instrumento e da cifra a 0,75× e 1×. | R$ 0 |
| [4.1](https://github.com/JonathanBenicio/entrenotas/issues/11) • Alinhamento assistido | Sugerir marcações entre o áudio e a referência do usuário, com alinhamento temporal dinâmico (DTW) em um worker | Comparar com marcações manuais, medir desvio em milissegundos e permitir aceitar ou desfazer sugestões sem sobrescrever edições. | R$ 0 |
| [4.2](https://github.com/JonathanBenicio/entrenotas/issues/12) • Confiança e correção | Mostrar alternativas e corrigir notas, acordes e tempos | Conferir persistência das correções e só mostrar probabilidades após calibrar com exemplos anotados. | R$ 0 |
| [5.0](https://github.com/JonathanBenicio/entrenotas/issues/13) • Círculo das quintas | Explorar relações harmônicas, modulações e transições | Destacar notas comuns e intervalos em exemplos conhecidos. | R$ 0 |
| [5.1](https://github.com/JonathanBenicio/entrenotas/issues/14) • CAGED e mapa do braço | Exibir intervalos, escalas, tríades, tétrades e trajetos entre digitações | Comparar as alturas em cada corda e o deslocamento sugerido. | R$ 0 |
| [5.2](https://github.com/JonathanBenicio/entrenotas/issues/15) • Professor por regras | Explicar o trecho selecionado nos dois modos | Validar as sete perguntas de referência sem rede ou chaves. | R$ 0 |
| [6.0](https://github.com/JonathanBenicio/entrenotas/issues/16) • Separação avançada de instrumentos | Mesa de mixagem, volume e solo por pista. Demucs no servidor local e avaliação de WebGPU ou WASM no navegador | Medir tempo e memória com uma gravação própria. Exibir só pistas disponíveis e preservar a opção de áudio original. | R$ 0 |
| [6.1](https://github.com/JonathanBenicio/entrenotas/issues/17) • Digitalização | Converter fotos e PDFs em MusicXML com Audiveris local | Revisar compassos e corrigir erros antes de salvar. Abrir o XML exportado também no Pages. | R$ 0 |
| [6.2](https://github.com/JonathanBenicio/entrenotas/issues/18) • Professor com IA local e OpenRouter | Avaliar modelos no navegador e Ollama no computador. Permitir chave própria no Pages e chave do servidor no modo local | Comparar as explicações com as regras e testar a indisponibilidade dos provedores. | R$ 0* |
| [7.0](https://github.com/JonathanBenicio/entrenotas/issues/19) • PWA instalável e offline | Instalar a SPA e abrir estudos salvos sem rede | Após o primeiro carregamento, testar modo avião, atualização do modelo e limpeza de cache sem apagar estudos. | R$ 0 |
| [7.1](https://github.com/JonathanBenicio/entrenotas/issues/20) • Área de estudo e guias | Player, abas Notas, Cifra, Partitura e Tablatura, ferramentas agrupadas, sequência e atalhos de teoria. | Alternar análise e guia lateral ou inferior no celular. Ouvir, visualizar e praticar C → Am sem perder a posição da música. | R$ 0 |
| [7.2](https://github.com/JonathanBenicio/entrenotas/issues/21) • Exemplos e OpenRouter | Galeria de estudos com arquivos para download, escolha de modelos gratuitos, Markdown, duração, tratamento de falhas e chave alternativa no servidor. | Reiniciar exemplos e retomar o estudo. Conferir prévia, resposta completa, nova tentativa limitada, cancelamento e regras locais nos dois modos. | R$ 0* |
| 7.3 • Implementada | [Análise visível](https://github.com/JonathanBenicio/entrenotas/issues/22), [cards de ferramentas](https://github.com/JonathanBenicio/entrenotas/issues/23) e [tríades interativas](https://github.com/JonathanBenicio/entrenotas/issues/24) | Selecionar uma nota, abrir uma ferramenta e transformar Dó maior em Dó menor pelo guia. Retomar o estudo na posição anterior. | R$ 0 |

\* O orçamento considera hardware próprio já disponível e exclui energia, internet e compra de equipamentos. Nenhum serviço pago é necessário para executar o plano. A integração automática com o Cifra Club fica fora da estimativa até haver uma opção confirmada.

## Custos e alternativas para uso pessoal

A meta é estudar sem contratar serviços. O principal limite será a capacidade do dispositivo, sobretudo memória, tempo de processamento e bateria no celular. Recursos pesados devem ser opcionais. O músico poderá continuar ouvindo e estudando mesmo se uma análise avançada ficar indisponível.

### Serviços e ferramentas

Os preços em dólares são referências para comparar alternativas. Conferir os planos antes de qualquer integração. Nenhuma assinatura faz parte do orçamento previsto.

| Serviço ou ferramenta | Custo para o projeto | Aplicação e limites |
|---|---|---|
| [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) | Gratuito para uso não comercial | Pesquisar músicas, artistas e álbuns respeitando os limites de consulta. |
| [AcoustID](https://acoustid.org/webservice) | Gratuito para uso não comercial | Identificar uma gravação por impressão digital, com chave e limites de uso. |
| [AudD](https://audd.io/) | Pago após avaliação | 300 consultas iniciais gratuitas. Planos a partir de US$ 5/mês. |
| [Soundslice](https://www.soundslice.com/plans/) | Gratuito com restrições | Uma partitura incorporada gratuitamente. O plano Licensing para ampliar a integração parte de US$ 100/mês. |
| MuseScore Studio | Gratuito | Editar partituras e exportar MusicXML no computador. |
| MuseScore.com | Gratuito com restrições | Parte do catálogo e dos downloads exige pagamento. |
| OpenSheetMusicDisplay | Gratuito | Exibir partituras MusicXML no navegador. |
| alphaTab | Gratuito | Ler arquivos Guitar Pro e exibir tablaturas. |
| Audiveris | Gratuito | Reconhecer notação em partituras digitalizadas no computador. |
| Verovio | Gratuito | Alternativa para renderizar notação musical. |
| Demucs | Gratuito em hardware próprio | Separar pistas de uma gravação. |
| Essentia | Gratuito para o uso pessoal previsto | Analisar ritmo, tonalidade e características do áudio. |
| Tonal.js | Gratuito | Calcular intervalos, escalas, acordes e relações harmônicas. |
| Basic Pitch | Gratuito | Estimar notas simultâneas. |
| TensorFlow.js | Gratuito | Executar modelos no navegador. |
| Dexie.js | Gratuito | Organizar a biblioteca em IndexedDB. |
| Python + FastAPI | Gratuito em hardware próprio | Executar o servidor local. |
| OpenRouter | Opcional, com limites | Usar rotas gratuitas nos dois modos e oferecer regras quando a cota acabar. |

### Funcionalidades sem assinatura

A coluna do Pages indica viabilidade técnica planejada. O estado de cada versão aparece na sequência de entregas. A busca pessoal funciona no próprio dispositivo. A pesquisa externa de músicas fica no modo local. O professor no Pages pode consultar o OpenRouter com autorização e chave do usuário.

| Funcionalidade | Custo previsto | GitHub Pages |
|---|---|---|
| Importar MP3 e WAV | R$ 0 | Sim, conforme os formatos decodificados pelo navegador |
| Importar MIDI | R$ 0 | Sim |
| Importar MusicXML e MXL | R$ 0 | Sim |
| Importar Guitar Pro | R$ 0 | Sim, nos formatos validados |
| Colar e interpretar cifras | R$ 0 | Sim |
| Importar ChordPro | R$ 0 | Sim |
| Pesquisar músicas por nome | R$ 0 | Sim, na biblioteca pessoal. MusicBrainz pelo servidor local |
| Identificar gravações pelo áudio | R$ 0 | Integração externa opcional no modo local |
| Importar automaticamente do Cifra Club | Indefinido | Sem API pública confirmada. Permitir link de referência e entrada manual |
| Digitalizar partituras de PDF ou imagem | R$ 0* | Importar o MusicXML gerado no computador |
| Sincronizar automaticamente com DTW | R$ 0 | Sim, em Web Worker |
| Editar a sincronização | R$ 0 | Sim |
| Mostrar confiança da análise | R$ 0 | Sim, após validação |
| Explorar o círculo das quintas | R$ 0 | Sim |
| Estudar o sistema CAGED | R$ 0 | Sim |
| Explicar transições entre acordes | R$ 0 | Sim |
| Manter biblioteca pessoal | R$ 0 | Sim, no dispositivo |
| Instalar e usar offline como PWA | R$ 0 | Sim, após baixar os recursos |
| Separar instrumentos com Demucs | R$ 0* | Experimental no navegador. Execução prevista no computador |
| Estudar com professor baseado em regras | R$ 0 | Sim |
| Consultar o OpenRouter | R$ 0 na rota gratuita | Sim, com internet, chave pessoal e cota disponível |
| Estudar com IA local | R$ 0* | Depende de memória e compatibilidade do aparelho |

### Como evitar despesas

| Serviço ou despesa | Alternativa priorizada |
|---|---|
| AudD | Chromaprint + AcoustID + MusicBrainz |
| Soundslice | OpenSheetMusicDisplay + alphaTab e sincronização própria |
| MuseScore Pro | MuseScore Studio e arquivos MusicXML disponíveis |
| Separação de instrumentos por assinatura | Demucs no computador |
| APIs pagas de inteligência artificial | Ollama, WebLLM ou Transformers.js |
| Banco de dados em nuvem | IndexedDB + Dexie.js |
| Servidor contratado | Computador pessoal com Docker Compose |
| Armazenamento em nuvem | Armazenamento do navegador e cópias exportadas pelo usuário |

Essas alternativas diferem em cobertura, desempenho e qualidade. Comparar com os mesmos exercícios e gravações antes de escolher um componente.

## Processamento avançado nas duas modalidades

### Separação de instrumentos • 6.0

- **Navegador** — Avaliar um modelo compatível com ONNX Runtime Web, com WebGPU quando disponível e WebAssembly como alternativa. Verificar se a conversão do modelo preserva qualidade e se o tamanho permite distribuição no Pages. Medir tempo, memória de pico e consumo de bateria no celular. Manter as camadas aproximadas atuais quando o aparelho não comportar o modelo.
- **Computador** — Executar Demucs pelo perfil de áudio do Docker Compose. Permitir volume, solo e silenciamento por pista. Comparar notas detectadas na mistura e em uma pista isolada. Os instrumentos disponíveis dependem do modelo.
- **Do computador para o celular** — Exportar pistas e marcações com tempos de início e duração, depois importá-las na SPA. Este fluxo dispensa conexão direta com o servidor. Eventual acesso pela rede doméstica exigirá configuração segura e explícita, mantendo o Pages isolado.

### Professor musical • 5.2 e 6.2

**Nível 1 — Regras musicais.** Calcular a resposta no dispositivo com base na tonalidade, no acorde atual, nos acordes vizinhos e na afinação. Permitir ouvir a comparação e destacar o resultado no instrumento. As perguntas de referência para os testes são as seguintes.

1. Por que essa nota combina com o acorde?
2. Qual é a função desse acorde?
3. Por que essa nota está fora da escala?
4. Quais notas permanecem entre os dois acordes?
5. Como substituir esse acorde e que efeito isso produz?
6. Qual escala posso experimentar para improvisar?
7. Qual caminho exige menos deslocamento entre duas digitações?

**Nível 2 — IA local.** O motor musical fornece fatos estruturados e indica incertezas. A IA adapta a explicação ao nível do estudante. Avaliar WebLLM e Transformers.js no navegador, Ollama no computador e variantes compactas das famílias Gemma, Qwen e Llama. Testar respostas em português, fidelidade às notas calculadas e tempo de resposta. Se o modelo falhar, exibir a explicação por regras. OpenRouter continua como opção externa separada e voluntária.


## Decisões para as próximas entregas

1. **Guardar o trabalho do músico.** Usar IndexedDB com Dexie. Salvar título, duração, versão da análise, eventos, referência, correções e último instante. Guardar o áudio apenas por escolha explícita. Consultar espaço disponível e oferecer exportação JSON versionada. O navegador pode apagar dados locais e a troca de aparelho exige exportação.
2. **Separar estimativas e referências.** Identificar cada evento como detectado, importado ou corrigido. Usar segundos para a reprodução e manter compasso e tempo musical quando disponíveis. Correções manuais prevalecem na visualização, com opção de voltar ao original.
3. **Começar pelo essencial do ChordPro.** Reconhecer acordes entre colchetes, título, artista e tom. Preservar diretivas desconhecidas como texto e informar limitações. Renderizar texto sem executar HTML importado. Limitar o tamanho descompactado de MXL.
4. **Tratar links como referências.** Permitir salvar e abrir uma URL HTTPS do Cifra Club junto ao estudo. Para exibir a cifra, aceitar texto ou arquivo autorizado. Importação automática por URL depende de autorização, licença do conteúdo e suporte a CORS. Não depender de scraping, proxy ou catálogo comercial.
5. **Partituras por nome ficam para depois.** MusicBrainz pode enriquecer metadados, sujeito às regras de uso. Não fornece automaticamente a partitura. Só integrar acervos com acesso autorizado, licença por edição e consulta compatível com navegador. A busca deve ser opcional e iniciada pelo usuário.

## Bibliotecas e licenças

Licenças declaradas nos pacotes consultados. As versões candidatas ainda precisam de teste de compatibilidade. O projeto segue MIT e cada componente conserva sua licença.

| Uso | Pacotes ou tecnologia | Licença e ação |
|---|---|---|
| SPA, teoria e áudio atuais | React, Vite, Tonal, Pitchy, @tonejs/midi, fft.js | MIT. Manter avisos de autoria e licença. |
| Análise polifônica | [Basic Pitch 1.0.1](https://www.npmjs.com/package/@spotify/basic-pitch/v/1.0.1), TensorFlow.js e backend WASM 3.21.0 | Apache-2.0. Manter licença, avisos aplicáveis e conferir os pesos a cada atualização. |
| Interface | Lucide React, Inter e Manrope | ISC e OFL-1.1 declaradas. Conferir atribuições dos ícones e incluir licenças das fontes. |
| Biblioteca pessoal | IndexedDB + [Dexie 4.4.7](https://www.npmjs.com/package/dexie/v/4.4.7) | API do navegador e Apache-2.0. Usar banco local, sem Dexie Cloud. |
| Cifras | Leitor próprio do subconjunto [ChordPro](https://www.chordpro.org/chordpro/chordpro-introduction/) | MIT para o código próprio. [ChordSheetJS 18.0.1](https://www.npmjs.com/package/chordsheetjs/v/18.0.1) declara GPL-2.0-only. Avaliar obrigações antes de incorporar. |
| Partituras | [OpenSheetMusicDisplay 3.0.0](https://www.npmjs.com/package/opensheetmusicdisplay/v/3.0.0) e [fflate 0.8.4](https://www.npmjs.com/package/fflate/v/0.8.4) se necessário | BSD-3-Clause e MIT. Carregar sob demanda e conferir fontes musicais. |
| Guitar Pro | [alphaTab 1.10.0](https://www.npmjs.com/package/@coderline/alphatab/v/1.10.0) | MPL-2.0. Preservar avisos e disponibilizar o código dos arquivos cobertos, inclusive alterações aplicáveis. Verificar bancos de sons separadamente. |

Antes de cada publicação, revisar dependências diretas e transitivas do lockfile, fontes, modelos e exemplos. Atualizar `public/THIRD-PARTY.txt` e conferir sua presença no build e no HTML independente. A licença da biblioteca não concede direitos sobre músicas, cifras ou partituras.

## Hospedagem e custo

- **GitHub Pages** — Repositório público no GitHub Free e domínio `github.io`. Pelos [limites oficiais](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), o site publicado pode ter até 1 GB. Há limites flexíveis de 100 GB de transferência por mês e 10 builds por hora no fluxo padrão. O deploy expira em 10 minutos. Rever termos antes de qualquer uso comercial.
- **Orçamento técnico sugerido** — Manter a abertura inicial abaixo de 1 MB transferido, medir no navegador com cache vazio e carregar análise, partitura e tablatura somente quando solicitadas. Registrar o tamanho de cada build e evitar duplicar modelos no histórico Git. Distinguir tamanho em disco de tráfego real.
- **Privacidade** — Não enviar áudio ou estudos para o repositório. Não embutir chaves no código, no build ou em variáveis Vite públicas. No Pages, a chave pessoal só existe em memória durante a sessão. Priorizar recursos nativos e bibliotecas locais. Planos de teste com crédito temporário ficam fora do caminho essencial.
- **Publicação** — Desenvolver em branch, rodar testes e `npm run pages`, conferir a rota `/entrenotas/` em celular e desktop, revisar antes de selecionar a branch no Pages e validar o endereço público. Para navegação interna, usar fragmentos de URL para evitar erro 404 ao recarregar. Restringir o futuro service worker a `/entrenotas/`.
- **Custo local** — Usar o computador existente, Docker Compose e ferramentas locais. Prever armazenamento, energia e tempo de processamento. O OpenRouter é opcional e depende de internet. A meta de R$ 0 em assinaturas e APIs independe da disponibilidade dele.
- **Fora do escopo atual** — Hospedagem paga de backend, modelos pagos, sincronização de contas e armazenamento remoto de gravações.
