# EntreNotas • Roadmap para GitHub Pages e servidor local

**Objetivo** — Abrir uma gravação no celular, importar uma cifra ou partitura, corrigir o que o detector errou e retomar o estudo no dia seguinte. Manter o custo recorrente de infraestrutura em **R$ 0** com o repositório público, o endereço gratuito do Pages e processamento local.

**Próxima entrega recomendada** — Estabilizar a versão polifônica, implementar os dois modos de execução e salvar a análise no dispositivo. As versões abaixo indicam ordem proposta, sem datas prometidas.

## Ponto de partida

- A [versão pública](https://jonathanbenicio.github.io/entrenotas/) usa React e Vite em `main/docs`. O build em `89f38c6` ocupa cerca de 734 kB.
- A [branch polifônica](https://github.com/JonathanBenicio/entrenotas/tree/feature/analise-polifonica) em `9647c68` ocupa cerca de 4,7 MB em `docs`. Inclui Basic Pitch, tríades estimadas e três camadas de áudio aproximadas. O modelo carrega ao importar áudio. A biblioteca atual perde os estudos ao recarregar.
- Em um MP3 de 166 segundos houve detecção de notas em cerca de 160 segundos. Essa medida de cobertura não indica acerto das notas nem dos acordes. Para medir precisão, usar exercícios próprios com notas e tempos conhecidos.

## Uma SPA, dois modos de execução

**Decisão de arquitetura** — Manter uma interface React e um formato de estudo. O build define se a SPA pode usar o servidor local. Quando puder, a API informa quais recursos estão prontos. As configurações e os comandos desta seção são propostas de implementação.

| Recurso | GitHub Pages · `browser` | Computador · `local` |
|---|---|---|
| Entrada | `npm run pages` gera arquivos estáticos em `docs` | `docker compose up --build` inicia a interface e a API em um comando |
| Áudio | Basic Pitch em Web Worker e camadas aproximadas | Mesmo fluxo, com opção de separar instrumentos com Demucs |
| Cifras, partitura e tablatura | Importação e edição no navegador | Mesmo editor, com digitalização adicional via Audiveris |
| Professor | Regras musicais locais, com estudo de viabilidade de WebLLM | Regras, Ollama local ou OpenRouter opcional pela API |
| Biblioteca | IndexedDB no dispositivo | IndexedDB na origem local e cache de modelos em volume Docker |
| Sem conexão | Estudos baixados após implementar a PWA | Processamento local após baixar imagens e modelos. OpenRouter e buscas externas ficam indisponíveis |

A biblioteca de `localhost` é independente da biblioteca de `github.io`. Exportar e importar estudos entre os modos com o mesmo esquema versionado, incluindo arquivo de áudio somente por escolha do usuário.

### 2.0A • Configuração e isolamento do Pages

- Usar `VITE_RUNTIME=browser|local`. Ausência da variável seleciona `browser`. Valor inválido deve interromper o build com mensagem clara.
- No comando `npm run pages`, fixar `browser` na configuração Vite para o modo `pages`, inclusive quando o ambiente do desenvolvedor definir `local`. Manter a base `/entrenotas/`. O HTML independente também usa `browser`.
- O Pages executa todas as funções disponíveis no próprio navegador. Não consultar `localhost`, `/api`, OpenRouter ou serviços de inferência. Carregar scripts, pesos e fontes da própria publicação. Links de referência abrem externamente por ação do usuário.
- Preservar `npm run dev` como opção leve para testar o modo navegador. O atalho local completo será `npm run local`, executando Docker Compose com `VITE_RUNTIME=local` configurado no serviço web.
- **Aceite** — Gerar o Pages com a variável de shell em `local`, desligar o Docker e testar importação, reprodução e teoria. Falhar o teste se houver tentativa de contato com a API, serviço externo ou chave de teste nos artefatos.

### 2.0B • Servidor local com Docker Compose

1. Criar `compose.yaml`, Dockerfiles, `.dockerignore` e `.env.example` sem credenciais. Ignorar arquivos privados no Git e no contexto de build. Basear a primeira versão em CPU, com GPU opcional.
2. Iniciar `web` e `api` por padrão. Expor apenas a interface em `127.0.0.1:5173`. Encaminhar `/api` pela mesma origem para FastAPI na rede interna. O navegador chama a API com caminhos relativos. O acesso do celular pela rede doméstica fica para outra etapa.
3. Implementar `GET /api/health` e `GET /api/capabilities`. Uma ferramenta só aparece como disponível após a verificação do serviço e de seus modelos. Se a API falhar, exibir “Modo navegador” e manter o estudo aberto.
4. Adicionar [perfis do Compose](https://docs.docker.com/compose/how-tos/profiles/) para os componentes pesados. O perfil `audio` habilita Demucs, `omr` habilita Audiveris e `llm` inicia Ollama. Permitir ativação persistente com `COMPOSE_PROFILES=audio,omr,llm` no ambiente local. Mostrar espaço e requisitos estimados antes do download dos modelos.
5. Para tarefas longas, criar `POST /api/jobs`, acompanhar progresso em `GET /api/jobs/{id}` e cancelar com `DELETE /api/jobs/{id}`. Limitar concorrência, limpar temporários em conclusão, falha ou cancelamento e manter apenas modelos no volume persistente por padrão.
6. **Aceite** — Partindo de uma máquina com Docker Compose e sem chaves, iniciar os serviços básicos, desligar a API durante um estudo e verificar a recuperação. Testar cada perfil isoladamente e encerrar com `docker compose down` sem apagar estudos.

### Professor musical e OpenRouter

A primeira versão usa regras de teoria musical em ambos os modos. O servidor poderá complementar uma explicação sob demanda. A configuração proposta fica exclusivamente na API local.

```dotenv
AI_PROVIDER=rules
OPENROUTER_MODEL=openrouter/free
OPENROUTER_API_KEY=
```

- **Regras** — `AI_PROVIDER=rules` como padrão. Explicar graus, intervalos, tensões e movimentos de vozes sem conta.
- **Ollama** — `AI_PROVIDER=ollama` com perfil `llm`. Executar o modelo no computador do usuário.
- **OpenRouter** — `AI_PROVIDER=openrouter` com chave pessoal disponível apenas no servidor. O endpoint `POST /api/tutor` aceita apenas o modelo gratuito [openrouter/free](https://openrouter.ai/openrouter/free) nesta etapa. Não habilitar troca automática para modelos pagos. A disponibilidade e os [limites do serviço](https://openrouter.ai/docs/api/reference/limits) podem mudar.
- **Privacidade** — Indicar que a resposta usa um provedor externo e mostrar o trecho de contexto antes do envio. Enviar apenas a pergunta e dados musicais selecionados, como tonalidade e acordes. Excluir arquivos, gravações, letras, nomes de arquivos e histórico da biblioteca. Não registrar chaves nem conteúdo das perguntas em logs.
- **Aceite** — Simular chave ausente, erro de autenticação, limite de requisições e tempo esgotado. Em todos os casos, oferecer resposta por regras, sem cobranças ou troca silenciosa de provedor. Conferir que o navegador nunca recebe a chave.

## Sequência de entregas

| Prioridade | Versão proposta | Entrega para o músico | Como validar antes de avançar |
|---|---|---|---|
| P0 | 2.0 • Polifonia estável | Importar, cancelar, alternar entre notas e acordes e ouvir camadas | Testar uma gravação de 3 min em Android e iPhone reais. Registrar tempo, falhas e consumo de memória quando disponível. Cancelar e importar de novo sem travar. Comparar tríades detectadas com uma referência conhecida e registrar erros. |
| P0 | 2.0A • Modos | Selecionar navegador ou servidor pela configuração | Testar o build do Pages isolado e o modo local com API simulada. |
| P0 | 2.0B • Docker | Subir SPA e FastAPI com um comando | Verificar saúde, recursos disponíveis e funcionamento com a API desligada. |
| P0 | 2.1 • Biblioteca local | Salvar análise, marcações e posição do player. Áudio opcional. Exportar e restaurar o estudo | Fechar a aba e reabrir sem repetir a análise. Testar falta de espaço, exclusão, restauração e associação manual do áudio. |
| P1 | 2.2 • Cifras | Colar texto, importar TXT ou ChordPro, editar acordes, transpor e simular capotraste | Conferir acordes com baixo invertido, sétimas e sustenidos. Transpor e desfazer sem perder o original. Exibir forma tocada e som resultante. |
| P1 | 2.3 • Sincronização manual | Tocar em cada acorde no momento certo, ajustar marcações, repetir trecho A–B e reduzir velocidade | Sincronizar oito compassos, corrigir um ponto, buscar no áudio e reabrir. Manter alinhamento do instrumento e da cifra a 0,75× e 1×. |
| P1 | 3.0 • Partituras | Abrir MusicXML e MXL, escolher parte, ampliar e seguir compassos com o cursor | Validar pausas, durações, acidentes, mudanças de andamento e repetições em exemplos autorizados. Permitir corrigir o alinhamento com a gravação. |
| P2 | 3.1 • Tablaturas | Experimentar Guitar Pro com alphaTab. Preservar afinação, cordas e casas registradas no arquivo | Testar GP3, GP4 e GP5 separadamente. Anunciar somente formatos validados. Confirmar licenças dos recursos distribuídos. |
| P2 | 3.2 • Alinhamento assistido | Sugerir marcações entre o áudio e a referência do usuário, com alinhamento temporal dinâmico (DTW) em um worker | Comparar com marcações manuais, medir desvio em milissegundos e permitir aceitar ou desfazer sugestões sem sobrescrever edições. |
| P2 | 3.3 • Estudo offline | Instalar a SPA e abrir estudos salvos sem rede | Após o primeiro carregamento, testar modo avião, atualização do modelo e limpeza de cache sem apagar estudos. |
| P2 | 4.0 • Teoria visual | Círculo das quintas, CAGED, digitações, transições e alternativas | Verificar intervalos, digitações e notas comuns com exemplos conhecidos. Mostrar pontuação de confiança como percentual só após calibração. |
| P2 | 4.1 • Professor | Regras nos dois modos. Ollama e OpenRouter opcionais no modo local | Testar a mesma pergunta com e sem conexão. Identificar a origem da resposta e verificar o retorno às regras. |
| P2 | 5.0 • Instrumentos | Mesa de mixagem, volume e solo por pista. Demucs no servidor local e avaliação de WebGPU ou WASM no navegador | Medir tempo e memória com uma gravação própria. Exibir só pistas disponíveis e preservar a opção de áudio original. |
| P2 | 5.1 • Digitalização | Converter fotos e PDFs em MusicXML com Audiveris local | Revisar compassos e corrigir erros antes de salvar. Abrir o XML exportado também no Pages. |
| P2 | 5.2 • Identificação | Pesquisa opcional no servidor local com MusicBrainz e Chromaprint + AcoustID | Confirmar envio externo de metadados ou impressão digital. Permitir preenchimento manual sem conexão. |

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
- **Privacidade** — Não enviar áudio ou estudos para o repositório. Nenhuma chave secreta em JavaScript ou variáveis Vite públicas. Priorizar recursos nativos e bibliotecas locais. Planos de teste com crédito temporário ficam fora do caminho essencial.
- **Publicação** — Desenvolver em branch, rodar testes e `npm run pages`, conferir a rota `/entrenotas/` em celular e desktop, revisar antes de integrar à `main` e validar o endereço público. Para navegação interna, usar fragmentos de URL para evitar erro 404 ao recarregar. Restringir o futuro service worker a `/entrenotas/`.
- **Custo local** — Usar o computador existente, Docker Compose e ferramentas locais. Prever armazenamento, energia e tempo de processamento. O OpenRouter é opcional e depende de internet. A meta de R$ 0 em assinaturas e APIs independe da disponibilidade dele.
- **Fora do escopo atual** — Hospedagem paga de backend, modelos pagos, sincronização de contas e armazenamento remoto de gravações.
