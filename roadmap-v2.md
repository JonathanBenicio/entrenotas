# EntreNotas — Roadmap v2

**Objetivo** — Permitir que uma pessoa ouça uma aba autorizada, acompanhe a harmonia, corrija a análise e retome o estudo em outro dispositivo.

Este plano atualiza as prioridades do [roadmap original](ROADMAP.md). A versão 2 deste documento não indica uma versão lançada. O [README](README.md) descreve o funcionamento atual. As entregas abaixo estão propostas, sem datas prometidas.

## Ponto de partida após a release 0.1.0

A [release integrada pelo PR #27](https://github.com/JonathanBenicio/entrenotas/pull/27) reúne o trabalho até a 7.3. O [histórico](ROADMAP.md) registra as entregas e o [plano de dados](roadmap-dados.md) trata do diagnóstico opcional.

| Disponível na 7.3 | Próximo resultado |
| --- | --- |
| Biblioteca local em Dexie/IndexedDB, backup JSON, marcações, correções e cache offline da aplicação | Abrir um estudo novo em outro dispositivo com a mesma conta e controle de revisão |
| Análise de arquivo, MIDI, microfone monofônico e guia de tríades | Captura de aba autorizada e processamento incremental com latência medida |
| Cifras, marcação manual, alinhamento sugerido, MusicXML e Guitar Pro | Recuperar a sincronização das diferentes visualizações ao reabrir o estudo |
| MusicBrainz no servidor local, Demucs, professor por regras, Ollama e OpenRouter opcionais | Melhorar resiliência e prática orientada pelos erros |

A [validação física da 7.3](VALIDACAO-MOVEL.md) segue pendente em Android e iPhone na [issue #1](https://github.com/JonathanBenicio/entrenotas/issues/1). Registrar essa referência antes de comparar o desempenho do P1.

## Decisões de produto

- Manter React, Vite e GitHub Pages em `/entrenotas/`. O visitante pode estudar sem conta. Processar o áudio no dispositivo e descartar as gravações da sessão ao encerrá-la.
- Substituir a biblioteca IndexedDB da 7.3 pelo **Supabase** como fonte principal. A biblioteca começa vazia. Não haverá migração, leitura de registros antigos ou escrita simultânea nos dois bancos. Exigir login apenas para recursos pessoais na nuvem. Não exigir Docker, Spotify ou YouTube para usar o aplicativo.
- Priorizar **Ouvir aba** e validar cedo a captura e a latência. O suporte depende da combinação de navegador, sistema operacional, fonte e permissões.
- Manter a meta de **R$ 0 de infraestrutura recorrente**. Monitorar banco, armazenamento e tráfego conforme os [limites vigentes do Supabase](https://supabase.com/pricing). Prever indisponibilidade ou pausa do projeto gratuito.

## Jornada de estudo

Em **Nova sessão**, oferecer Importar música, Ouvir aba, Ouvir instrumento, Importar MIDI, Importar cifra, Importar partitura e Minha biblioteca conforme cada recurso ficar disponível.

| Modo | Entrada | Experiência |
| --- | --- | --- |
| Ao vivo | Aba autorizada ou microfone | Acompanhar notas e acordes estimados. O relógio segue a captura. |
| Análise completa | Áudio local autorizado ou MIDI | Navegar na linha do tempo, repetir trechos e corrigir eventos. |
| Retomar | Estudo salvo | Abrir eventos e correções sem reanalisar. Selecionar novamente o arquivo para ouvir a gravação original. |

A captura ao vivo não controla o player de outra aba. Para revisar uma sessão autorizada, encerrar a captura e trabalhar sobre os eventos retidos em memória. Salvar na nuvem exige uma ação explícita.

## P0 — TypeScript incremental

A fase começa na branch `version-2/P0`. As demais fases seguem o padrão `version-2/P1` até `version-2/P4`. Atualizar cada branch com a main antes de iniciar a fase correspondente.

| Etapa | Linear | Entrega e critério de aceite |
| --- | --- | --- |
| P0.1 | JON-26 | Configurar TypeScript estrito para TS e TSX, mantendo a leitura de módulos JavaScript pelo compilador. |
| P0.2 | JON-27 | Compartilhar tipos de notas, eventos, tríades e movimentos de vozes. Usar esses contratos como base para o estudo versionado de P1. |
| P0.3 | JON-28 | Migrar relações e tríades. Verificar as 48 combinações, inversões e condução de vozes. |
| P0.4 | JON-31 | Rodar `npm run typecheck` no GitHub Actions antes dos testes. |
| P0.5 | JON-29 | Tipar análise de áudio e mensagens dos workers, cobrindo progresso, resultados, erros e cancelamento. |
| P0.6 | JON-30 | Migrar componentes React para TSX por funcionalidade, começando pelo explorador de tríades. Validar teclado e celular. |
| P0.7 | JON-32 | Revisar as dependências JavaScript restantes e retirar `allowJs` quando a aplicação puder ser verificada sem ele. |

**Primeira entrega** — P0.1 a P0.4 liberam o início de P1 após verificação de tipos, testes e build. As demais conversões podem avançar por módulo junto com as funcionalidades. Dados recebidos de arquivos ou serviços ainda exigem validação em execução.

### P0.8 a P0.13 — Contexto e agentes

| Etapa | Linear | Verificação |
| --- | --- | --- |
| P0.8 | JON-34 | [Configuração do Codex](.codex/config.toml) para projetos confiáveis. Conferir limites no cliente instalado. |
| P0.9 | JON-35 | [Nove perfis](.codex/agents) e [modelo reutilizável](templates/codex-agent-template.toml). Confirmar disponibilidade do modelo antes de delegar. |
| P0.10 | JON-36 | [Identificação do ai-memory](.ai-memory.toml) configurada. Leitura e escrita dependem de conexão ao serviço. |
| P0.11 | JON-37 | [Instruções do projeto](AGENTS.md) com consulta por assunto. |
| P0.12 | JON-38 | [Seleção de agentes e plugins](fluxo-desenvolvimento.md#agentes-do-codex-e-consumo-de-contexto) conforme a tarefa e as permissões da sessão. |
| P0.13 | JON-39 | Comparar uso agregado em sessões equivalentes. A redução do arquivo de instruções já pode ser medida no Git. A economia de tokens em execução segue em avaliação. |

### Documentação e processo da P0

- JON-40 — [Avaliação estratégica da v2](AVALIACAO-TEMPORARIA-V2.md), com o retrato das 28 tarefas originais e 18 cenários financeiros.
- JON-41 — [Integração do Notion e acompanhamento das entregas](fluxo-desenvolvimento.md#conferência-de-entrega).

O [PR #28](https://github.com/JonathanBenicio/entrenotas/pull/28) reúne a base TypeScript, os workers, os primeiros componentes TSX e a configuração dos agentes. P0.6 e P0.10 têm trabalho pendente. P0.7 e P0.13 aguardam execução. Consultar o Linear para o estado atual.

## P1 — Captura ao vivo e primeira biblioteca sincronizada

### 1. Ouvir aba e analisar em tempo real

- [ ] Iniciar [getDisplayMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia) por ação do usuário em contexto seguro. Orientar a escolher uma aba e marcar o compartilhamento de áudio. O navegador exige vídeo na solicitação. Descartar a imagem sem exibir, gravar ou transmitir.
- [ ] Conferir se existe uma faixa de áudio. Tratar cancelamento, permissão negada, captura sem áudio e navegador incompatível. Oferecer importação local como alternativa.
- [ ] Encaminhar amostras via Web Audio e AudioWorklet para uma fila limitada no worker. Evitar reproduzir o áudio capturado em duplicidade. Exibir captura ativa e oferecer **Parar**.
- [ ] Adaptar [analyze.ts](analyze.ts) e [analysis.worker.ts](analysis.worker.ts) para janelas incrementais mono a 22.050 Hz. Consolidar eventos sobrepostos, medir atraso e descartar janelas antigas sob sobrecarga. Avaliar Basic Pitch em tempo real antes de prometer polifonia em todos os aparelhos.
- [ ] Priorizar notas e acordes com indicação de incerteza. Estimar BPM e tonalidade quando houver contexto suficiente. Não preencher silêncios com palpites.

**Aceite** — Usar uma aba de teste com áudio próprio. Registrar navegador, sistema, latência mediana e p95, perdas e memória após dez minutos. Testar silêncio, recusa e ausência de áudio. Parar pelo aplicativo e pelo navegador deve encerrar todas as faixas, desconectar os nós e liberar o worker. Conferir que nenhuma amostra saiu do dispositivo.

### 2. Um formato de estudo para todas as fontes

- [ ] Criar um modelo versionado com origem, duração, mapa de andamento, tonalidade e eventos com ID estável, início e duração em segundos, tipo, valor e confiança quando aplicável.
- [ ] Converter MIDI, análise de arquivo e captura para o mesmo formato. Preservar compassos e pulsos quando fornecidos. Separar estimativas originais de correções manuais.
- [ ] Centralizar o relógio em `engines/timeline.js` e a entrada contínua em `engines/realtime.js`. Reaproveitar [harmony.ts](harmony.ts), [music.js](music.js) e [sound.js](sound.js).

**Aceite** — Ao buscar, pausar e repetir um trecho, fluxo de notas, acorde atual, próximo acorde e instrumento devem concordar. Uma correção deve aparecer em todas as visualizações e poder ser desfeita.

### 3. Supabase e biblioteca privada mínima

- [ ] Configurar Supabase Auth por e-mail e retorno para `/entrenotas/`. Adicionar Google e GitHub depois. Usar apenas URL e chave publicável no frontend. Isolar a configuração em `services/supabase.js`.
- [ ] Versionar o esquema novo em `supabase/migrations/`. Começar com `studies` para proprietário, título, origem e revisão, `analyses` para resultados em JSONB e `annotations` para correções vinculadas à análise e ao evento. Listar estudos por metadados e carregar eventos ao abrir.
- [ ] Aplicar RLS a todas as tabelas expostas. Verificar o proprietário também nas relações filhas. Impedir leitura, inserção, alteração e exclusão por terceiros.
- [ ] Salvar, listar, reabrir e excluir estudos. Conferir a revisão no momento da escrita. Em conflito, oferecer recarregar ou salvar uma cópia. Sem conexão, sinalizar alterações em memória e permitir nova tentativa. Avisar antes de sair com alterações pendentes.

**Aceite do MVP** — Confirmar que uma conta nova começa sem estudos. Verificar que a análise visitante funciona sem rede após preparar o cache. Corrigir um acorde no computador, salvar e abrir no celular com a mesma conta. Verificar a correção sem o arquivo original. Confirmar que uma segunda conta não acessa os dados pela API. Simular edição simultânea e queda de rede sem sobrescrever a versão mais recente nem indicar sucesso indevido.

## P2 — Prática e biblioteca ampliada

- [ ] **Microfone** — Ampliar o treino monofônico existente para o caminho incremental com permissão explícita, controle de entrada e encerramento visível. Testar instrumento isolado e ruído ambiente.
- [ ] **Piano e violão** — Destacar notas, funções harmônicas e posições sugeridas. Permitir operação por teclado e identificar notas também por texto.
- [ ] **Minha biblioteca** — Adaptar a busca e a exportação à biblioteca na nuvem. Adicionar perfis, preferências, playlists e histórico de prática. Restaurar trecho e posição entre dispositivos.

**Aceite** — Praticar um trecho com o microfone, alternar instrumentos e retomar a sessão salva em outro aparelho sem perder marcações.

## P3 — Notação e referências externas

- [ ] Integrar cifras, MusicXML e Guitar Pro ao formato comum. Testar marcações manuais, alinhamento sugerido e cursor com mudanças de andamento após fechar e reabrir o estudo.
- [ ] Verificar os metadados e ISRC da consulta local existente ao MusicBrainz. Avaliar Spotify Web API com OAuth PKCE e referências do YouTube. Permitir remover vínculos sem perder estudos.
- [ ] Avaliar Supabase Storage privado para partituras e arquivos autorizados. Exigir adesão explícita para áudio, informar tamanho e permitir exclusão. Testar isolamento por proprietário.

**Limite para Spotify e YouTube** — A escolha de uma aba no navegador não concede direitos de análise, gravação ou sincronização. Antes de habilitar cada uso, revisar as [políticas do Spotify](https://developer.spotify.com/policy) e os [termos do YouTube](https://www.youtube.com/static?template=terms), registrar permissões e validar acesso público às APIs. Manter apenas referências permitidas quando faltar autorização. Não contornar proteções de reprodução.

**Aceite** — Abrir uma partitura autorizada, alinhar uma cifra e manter o estudo utilizável com os serviços externos desconectados.

## P4 — Recursos avançados

- [ ] **Separação** — Preservar as camadas aproximadas de [separation.ts](separation.ts). Estender o cancelamento da espera no navegador ao processamento do Demucs no servidor local. Confirmar interrupção, limpeza de temporários e disponibilidade para o próximo trabalho.
- [ ] **Professor musical** — Usar as regras existentes para propor exercícios a partir das dificuldades registradas. Testar o retorno às regras quando Ollama ou OpenRouter estiver indisponível. Manter prévia e consentimento para envio externo.
- [ ] **Colaboração** — Definir direitos de leitura e edição, histórico de versões e revogação antes de ativar Supabase Realtime. Compartilhar apenas estudos autorizados.

**Aceite** — Desligar o servidor local sem interromper o estudo, usar o professor sem chave externa e confirmar que um colaborador removido perde acesso às atualizações e aos dados protegidos.

## Sequência de execução

Após P0.4, começar com a prova de captura em uma aba própria e um estudo de teste no formato comum. Usar esse mesmo estudo para validar a biblioteca enquanto a análise incremental evolui. Concluir P1 com o teste entre dispositivos. Registrar a matriz de compatibilidade antes de anunciar suporte a navegadores ou plataformas específicas.

O projeto EntreNotas no Linear organiza 36 tarefas (28 originais, seis de contexto e agentes e duas de documentação e processo) em cinco marcos. Lovable pode apoiar protótipos sob demanda. Neon, Netlify, Vercel, Railway e Render ficam como alternativas caso surja uma limitação concreta da arquitetura escolhida.
