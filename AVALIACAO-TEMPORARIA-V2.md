# EntreNotas — Avaliação estratégica completa da versão 2

**Documento temporário para decisão · 31/12/2026 · Base técnica [44cc178](https://github.com/JonathanBenicio/entrenotas/tree/44cc178) · Em revisão**

> A aposta mais útil é permitir que alguém ouça um trecho autorizado, entenda o acorde, corrija uma leitura e retome o treino em outro aparelho. O teste decisivo é conseguir isso sem perder a correção, inclusive quando a rede ou o modelo falham.

## Resumo executivo

| Decisão | Recomendação | O que pode mudar a decisão |
| --- | --- | --- |
| Onde investir primeiro | Concluir os contratos TypeScript, testar captura autorizada e garantir que o mesmo evento sobreviva ao ciclo salvar → abrir → corrigir | Latência ou memória ruins em aparelhos reais favorecem análise posterior do trecho |
| O que deve continuar gratuito | Estudo local, importação, revisão, instrumentos e exportação. Conta apenas para recursos pessoais remotos | O custo de distribuição precisa ser medido separadamente da inferência local |
| O que sincronizar | Metadados, eventos, correções e posição. Começar a biblioteca Supabase vazia | Anexos só após provar isolamento, exclusão e orçamento |
| Vale sair do Pages? | Experimentar Cloudflare Workers Static Assets em paralelo, mantendo a rota atual até validar a troca | Limite de arquivo, política comercial, custo e teste de retorno ao host anterior |
| Vale conectar streaming? | Avaliar referências oficiais separadas do motor. Recusar o caminho que depende de extrair gravações protegidas | Autorização específica, termos vigentes e valor pedagógico demonstrado |
| Quando cobrar | Primeiro medir uso repetido e custo por estudo. Simular uma oferta para professores antes de desenvolver cobrança | No cenário moderado, 1.000 contas já ultrapassam o Free simulado. Ver [capítulo 21](#c21) |

**Escopo desta leitura.** O [roadmap vigente](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/roadmap-v2.md) e a fila continuam sendo as referências da entrega. A versão 2 é uma direção de produto. A release alvo é `0.2.0`. As recomendações aqui não alteram as 28 tarefas, não autorizam gastos e não representam uma implantação. O termo “temporário” indica o caráter revisável, mesmo com o arquivo versionado.

**Como interpretar.** 🔵 **Manter** indica algo existente e adequado. 🟢 **Adotar** é uma recomendação. 🟡 **Experimentar** exige prova limitada. 🟠 **Adiar** preserva uma possibilidade futura. 🔴 **Descartar** rejeita a solução descrita. ⚪ **Investigar** indica evidência insuficiente. Uma funcionalidade existente pode ter uma extensão experimental. Estado observado e julgamento são campos independentes.

Esforço e manutenção são relativos ao projeto. **P** envolve um módulo ou regra isolada, **M** atravessa interfaces ou ambientes e **G** implica mudança de contrato, operação contínua ou risco elevado. São comparações de escopo, sem previsão de dias. As tabelas temáticas explicam benefício, compatibilidade, dependências e risco. A [matriz](#c26) cruza esses dados com custo e manutenção.

As fontes vinculadas foram usadas como referências técnicas ou comerciais. Valores são fotografias de planejamento em dólar, sujeitos a região, impostos, conta e alterações. Preços não confirmados ficam em aberto. A revisão de código e de evidências anteriores não constitui uma nova bateria de testes, auditoria jurídica ou pesquisa com usuários.

## Índice

**Produto e posicionamento**

- [01 · Visão, propósito e diferenciais](#c01)
- [02 · Diagnóstico do repositório e funcionalidades existentes](#c02)
- [03 · Roadmap v2 e as 28 tarefas do Linear](#c03)
- [04 · Público-alvo, personas e jornadas](#c04)
- [05 · Concorrentes e oportunidades de mercado](#c05)
- [06 · Experiência, acessibilidade e Design System](#c06)

**Tecnologia e funcionalidades musicais**

- [07 · Arquitetura, TypeScript e organização do código](#c07)
- [08 · Motor musical unificado e fontes de entrada](#c08)
- [09 · Captura, processamento e qualidade de áudio](#c09)
- [10 · Reconhecimento de notas, acordes, BPM e tonalidade](#c10)
- [11 · Instrumentos, cifras, partituras, MIDI e tablaturas](#c11)
- [12 · Spotify, OAuth PKCE, Soloist, YouTube e outras integrações](#c12)
- [13 · Inteligência artificial e professor musical](#c13)
- [14 · Supabase, biblioteca, sincronização e colaboração](#c14)

**Infraestrutura e engenharia**

- [15 · Cloudflare e provedores freemium](#c15)
- [16 · Docker, BYOS e servidores próprios](#c16)
- [17 · 1-Click Deploy Button e EntreNotas Bridge](#c17)
- [18 · Segurança, privacidade, LGPD e direitos autorais](#c18)
- [19 · Performance, observabilidade, testes e qualidade](#c19)
- [20 · Plugins, automações e fluxo de desenvolvimento](#c20)

**Negócio e sustentabilidade**

- [21 · Custos operacionais e projeções financeiras](#c21)
- [22 · Monetização, Open Core e EntreNotas Pro](#c22)
- [23 · Crescimento, aquisição e retenção](#c23)
- [24 · Desktop, mobile, professores e escolas](#c24)
- [25 · Riscos, dependências e sustentabilidade de longo prazo](#c25)

**Tomada de decisão**

- [26 · Matriz de funcionalidades e tecnologias](#c26)
- [27 · Arquitetura recomendada](#c27)
- [28 · Recomendações para a versão 2](#c28)
- [29 · Possibilidades para versões futuras](#c29)
- [30 · Ideias descartadas, decisões pendentes e checklist](#c30)

## Parte I — Produto e posicionamento

<a id="c01"></a>

### 01 · Visão, propósito e diferenciais

O EntreNotas é um ambiente de estudo em português para aproximar o que a pessoa escuta daquilo que consegue tocar. O diferencial proposto é explicar uma leitura musical e deixar que o aluno a conteste. Uma análise imperfeita ainda serve ao estudo se a interface indicar dúvida, permitir ouvir de novo e guardar a correção.

**Unidade de valor.** Um trecho praticado e retomado. Para avaliar essa hipótese, observar em sessões consentidas quantas pessoas importam um exemplo, repetem uma passagem, corrigem um evento e recuperam essa alteração em até sete dias. Usar como denominador quem concluiu o primeiro estudo e já teve sete dias de observação. Medir à parte quem escolhe seguir como visitante.

- 🔵 Preservar o acesso sem conta e o processamento local. Isso reduz o tempo até a primeira experiência e a exposição de gravações.
- 🟢 Priorizar consistência entre audição, nomes das notas, função harmônica e posição no instrumento. Uma única correção deve ser suficiente.
- 🟡 Testar se a retomada entre aparelhos aumenta a prática. Se o usuário só faz sessões avulsas, repensar a ênfase no login.
- 🟠 Deixar catálogo público, distribuição musical e marketplace fora da proposta inicial. Cada um exige direitos, moderação e atendimento próprios.

<a id="c02"></a>

### 02 · Diagnóstico do repositório e funcionalidades existentes

A [release integrada](https://github.com/JonathanBenicio/entrenotas/pull/27) é `0.1.0`. A documentação chama a etapa funcional de **7.3**. A versão `1.0.0` em [package.json](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/package.json) é outro marcador. Recomenda-se alinhar a comunicação de versões antes de anunciar a próxima entrega. O [PR #28](https://github.com/JonathanBenicio/entrenotas/pull/28) contém trabalho de P0 em revisão. O retrato a seguir inclui essa branch e não presume que ela esteja publicada.

| Inventário observado | Evidência | Limite e decisão |
| --- | --- | --- |
| SPA React e Vite, exemplos, atalho de espaço, player, repetição A–B | [README](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/README.md), [src.jsx](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/src.jsx) | 🔵 Entrada pronta para testar a aprendizagem sem cadastro |
| Arquivos, MIDI, microfone e transcrição polifônica de arquivo | [analyze.js](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/analyze.js), [worker](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/analysis.worker.js) | 🔵 Preservar. Microfone monofônico e processamento de arquivo têm contratos diferentes |
| Harmonia, tríades, relações, posições e reprodução sintetizada | [harmony.js](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/harmony.js), [tríades](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/triads.ts), [som](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/sound.js) | 🔵 Reutilizar as regras. Posições são sugestões |
| Cifra editável, sincronização sugerida, MusicXML e Guitar Pro | [Chart](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/Chart.jsx), [Sheet](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/Sheet.jsx), [GuitarPro](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/GuitarPro.jsx) | 🔵 Existem. 🟢 Verificar persistência do alinhamento e do cursor |
| Mixer e camadas aproximadas | [separação](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/separation.js), [Mixer](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/Mixer.jsx) | 🔵 Diferenciar filtros locais de separação por modelo |
| Dexie/IndexedDB, JSON, correções e cache PWA | [Library](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/Library.jsx), [PWA](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/pwa.mjs) | 🔵 Disponíveis na 7.3. 🟢 Substituir a persistência principal conforme P1 |
| Professor por regras e provedores opcionais | [teacher.js](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/teacher.js), [AI](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/AI.jsx) | 🔵 Regras como modo básico. Personalização por histórico é futura |
| Serviços locais e recursos opcionais | [Compose](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/compose.yaml), [estado do ambiente](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/RuntimeStatus.jsx) | 🔵 MusicBrainz, Demucs e digitalização dependem de serviços. Uma simulação na galeria não comprova disponibilidade |
| TypeScript parcial e CI | [tsconfig](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/tsconfig.json), [tipos](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/types/music.ts) | 🔵 Iniciados em P0. JavaScript legado ainda fora da verificação estrita |
| Captura incremental, biblioteca remota, permissões de colaboradores, Spotify e Bridge | [plano v2](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/roadmap-v2.md) e hipóteses deste estudo | 🟢/🟡/⚪ Não apresentar como recursos entregues |

**Correções da análise inicial.** A biblioteca local e os importadores já existem. O nome Basic Pitch identifica um modelo utilizável localmente, sem login de streaming. A presença de um projeto de banco ou de tabelas propostas não comprova sincronização. O [histórico](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/ROADMAP.md) e os testes anteriores precisam ser lidos junto com a [pendência móvel](https://github.com/JonathanBenicio/entrenotas/issues/1).

<a id="c03"></a>

### 03 · Roadmap v2 e as 28 tarefas do Linear

Conferência das 28 tarefas no Linear em 31/12/2026, com **4 em andamento e 24 no backlog**. P0 tem 7 itens, P1 tem 12 e P2, P3 e P4 têm 3 cada. IDs permitem localizar as tarefas sem publicar links internos. A ordem de P1 abaixo é de leitura. As provas sugeridas ajudam na revisão, sem atualizar critérios ou estados no rastreador.

| Etapa | ID | Trabalho | Estado | Avaliação e prova sugerida |
| --- | --- | --- | --- | --- |
| P0.1 | JON-26 | Configurar TypeScript estrito com JavaScript coexistente | Em andamento | 🔵 Checar projeto misto sem emitir arquivos |
| P0.2 | JON-27 | Tipar os contratos de eventos e tríades | Em andamento | 🔵 Validar eventos e tríades também nas fronteiras de entrada |
| P0.3 | JON-28 | Migrar tríades e relações musicais para TypeScript | Em andamento | 🔵 Comparar nomes, inversões e posições com testes anteriores |
| P0.4 | JON-31 | Verificar tipos no GitHub Actions | Em andamento | 🔵 Confirmar que uma incompatibilidade de tipos falha na CI |
| P0.5 | JON-29 | Tipar análise de áudio e mensagens dos workers | Backlog | 🟢 Tipar buffers, progresso, erro e cancelamento sem cópias excessivas |
| P0.6 | JON-30 | Migrar componentes React para TSX por funcionalidade | Backlog | 🟢 Migrar por fluxo e testar teclado, toque e desmontagem |
| P0.7 | JON-32 | Consolidar a migração e revisar JavaScript residual | Backlog | 🟢 Identificar exceções JS antes de remover allowJs |
| P1 | JON-5 | Iniciar captura de aba por ação explícita | Backlog | 🟡 Confirmar gesto explícito, contexto seguro e descarte da imagem |
| P1 | JON-6 | Tratar permissão negada, incompatibilidade e ausência de áudio | Backlog | 🟢 Oferecer arquivo após recusa ou seletor sem áudio |
| P1 | JON-7 | Encaminhar áudio em fila limitada e encerrar a captura | Backlog | 🟢 Limitar fila e liberar todas as faixas ao parar |
| P1 | JON-8 | Processar janelas incrementais e medir latência | Backlog | 🟡 Medir atraso p95 e consolidar sobreposições |
| P1 | JON-9 | Exibir notas e acordes com grau de confiança | Backlog | 🟢 Permitir silêncio e indicação de dúvida |
| P1 | JON-10 | Definir o formato versionado de estudo | Backlog | 🟢 Versionar esquema e garantir IDs persistentes |
| P1 | JON-11 | Converter MIDI, arquivos e áudio ao vivo para o mesmo formato | Backlog | 🟢 Comparar conversores com o mesmo evento de teste |
| P1 | JON-12 | Unificar relógio e eventos da sessão | Backlog | 🟢 Verificar pausa, busca, repetição e troca de fonte |
| P1 | JON-13 | Configurar autenticação opcional com Supabase | Backlog | 🟢 Testar e-mail, retorno no subcaminho e visitante |
| P1 | JON-14 | Criar o esquema da biblioteca Supabase sem migrar o IndexedDB | Backlog | 🟢 Recriar em ambiente limpo, sem ler o banco antigo |
| P1 | JON-15 | Isolar estudos e registros vinculados com RLS | Backlog | 🟢 Exercitar CRUD cruzado entre duas contas e visitante |
| P1 | JON-16 | Sincronizar novos estudos entre dispositivos com controle de conflitos | Backlog | 🟢 Colidir revisões e recuperar a edição sem sobrescrever |
| P2 | JON-17 | Ampliar o treino monofônico para análise incremental | Backlog | 🟡 Comparar instrumento isolado, interface USB e ruído |
| P2 | JON-18 | Sincronizar piano e violão com navegação acessível | Backlog | 🟢 Conferir funções por texto, foco e sincronismo |
| P2 | JON-19 | Recuperar trechos e posição em outro dispositivo | Backlog | 🟢 Retomar posição e trecho sem exigir gravação remota |
| P3 | JON-20 | Validar alinhamento de cifras, MusicXML e Guitar Pro ao reabrir estudos | Backlog | 🟢 Reabrir estudo com mudança de andamento sem deslocar cursor |
| P3 | JON-21 | Revisar a consulta MusicBrainz e avaliar referências externas | Backlog | ⚪ Conferir ISRC, atribuição e remoção do vínculo |
| P3 | JON-22 | Avaliar arquivos privados no Supabase Storage | Backlog | 🟡 Medir tamanho, isolar objetos e provar exclusão |
| P4 | JON-23 | Interromper o processamento do Demucs ao cancelar no navegador | Backlog | 🟢 Verificar fim do processo, limpeza e próxima execução |
| P4 | JON-24 | Personalizar exercícios com base nas dificuldades registradas | Backlog | 🟡 Medir evolução e testar modo sem provedor externo |
| P4 | JON-25 | Controlar acesso e revogação em estudos colaborativos | Backlog | 🟡 Testar papéis, histórico e revogação antes de habilitar Realtime |

**Dependências que afetam a decisão.** O contrato de eventos precisa estabilizar antes de gravar correções. A prova de captura pode usar dados sintéticos enquanto isso. Nenhuma tela de biblioteca deve expor dados sem testar RLS nas tabelas filhas. A tarefa de avaliar uma referência ou arquivo privado pode terminar com evidência de inviabilidade. O plano de entrega cumulativa permanece descrito no [capítulo 28](#c28).

<a id="c04"></a>

### 04 · Público-alvo, personas e jornadas

Perfis hipotéticos para recrutamento. Ainda não há amostra que permita estimar mercado, propensão de pagamento ou preferência de plataforma.

| Perfil e contexto | Jornada a testar | Principal barreira | Evidência útil |
| --- | --- | --- | --- |
| Iniciante no celular | Abrir exemplo → tocar uma nota → ouvir o intervalo → repetir | Vocabulário e tela pequena | Explica a diferença com as próprias palavras |
| Instrumentista que aprende de ouvido | Importar trecho próprio → identificar acorde → corrigir → repetir A–B | Confiança excessiva na estimativa | Corrige sem apagar a análise original |
| Pessoa que estuda em dois aparelhos | Salvar no computador → abrir no celular → retomar o compasso | Confundir eventos com a gravação | Retoma a posição e entende quando selecionar o áudio |
| Professor e aluno | Compartilhar exercício autorizado → comentar → revogar | Direitos e acesso acidental | Aluno perde acesso remoto após revogação |
| Produtor com máquina local | Comparar filtros com Demucs → cancelar → iniciar outro trabalho | Instalação, memória e tempo | Sabe qual processamento ocorreu e consegue interrompê-lo |

Primeira rodada sugerida com cinco participantes de níveis diferentes, incluindo alguém que usa teclado ou leitor de tela. Observar sem instruções até a primeira dificuldade. Se três pessoas tropeçarem no mesmo passo, revisar o fluxo antes de acrescentar outra fonte. O critério é qualitativo, sem significância estatística.

<a id="c05"></a>

### 05 · Concorrentes e oportunidades de mercado

Comparação de oferta pública, sem testes de precisão lado a lado. Preços exibidos em páginas comerciais podem variar por país, promoção e periodicidade. Uma oferta anual equivalente a um mês não implica cobrança mensal.

| Referência | O que resolve e como se sustenta | Oportunidade e decisão |
| --- | --- | --- |
| [Moises](https://moises.ai/) | Separação, controle e prática com planos gratuitos e pagos | 🟢 Explicar o limite das camadas locais. 🟠 Evitar competir em processamento hospedado sem medir GPU |
| [Chordify](https://chordify.net/premium) | Acordes sincronizados. Oferta Basic observada de US$ 24/ano, equivalente a US$ 2/mês | 🟡 Testar a correção de um acorde com contexto harmônico |
| [MuseScore Studio](https://musescore.org/en) | Editor gratuito e aberto, distinto do serviço de catálogo e assinaturas | 🔵 Interoperar via MusicXML. 🟠 Adiar edição completa de partituras |
| [Soundslice](https://www.soundslice.com/plans/) | Prática com notação sincronizada. Free, Plus a US$ 5/mês e Teacher a US$ 20/mês para até 100 alunos na oferta consultada | 🟡 Validar exercício com devolutiva antes de construir gestão escolar |
| [Cifra Club](https://www.cifraclub.com.br/pro/) e [Ultimate Guitar](https://www.ultimate-guitar.com/pro/) | Cifras, tablaturas e benefícios pagos. Preços locais a confirmar | 🟢 Importação pelo usuário e linguagem brasileira. 🔴 Replicar catálogo sem licença |
| [Yousician](https://yousician.com/pricing) e [Simply Piano](https://www.hellosimply.com/simply-piano) | Aprendizagem guiada e assinatura. Valores dependem da oferta | 🟡 Feedback por erro recorrente e prática curta |
| [BandLab](https://www.bandlab.com/membership) | Criação colaborativa e assinatura | 🟠 Priorizar revisão de estudo antes de uma estação de gravação multipista |
| [Sonic Visualiser](https://www.sonicvisualiser.org/) | Ferramenta aberta e gratuita para inspeção de áudio | 🟡 Mostrar incerteza de forma compreensível sem exigir domínio de espectrogramas |

**Hipótese competitiva.** Oferecer estudo corrigível em português com dados portáveis. Para testá-la, pedir ao participante que resolva o mesmo erro no EntreNotas e na ferramenta que já usa, alternando a ordem. Registrar tempo, número de tentativas, compreensão e preferência após 48 horas. Preços de concorrentes não comprovam disposição local a pagar.

<a id="c06"></a>

### 06 · Experiência, acessibilidade e Design System

🟢 **Nova sessão** deve separar ações imediatas de referências. Priorizar “Importar música”, “Ouvir instrumento”, “Ouvir aba autorizada” e “Minha biblioteca”. Agrupar MIDI, cifra, MusicXML e Guitar Pro em importação por formato. Mostrar serviços locais só quando disponíveis e referências externas em área separada. Explicar no momento de salvar que a nuvem pode guardar o estudo sem áudio.

| Estado | Texto ou comportamento proposto | Como verificar |
| --- | --- | --- |
| Permissão recusada | “Você pode continuar com um arquivo local.” | Foco retorna ao botão. Sem nova solicitação automática |
| Sem áudio compartilhado | “A seleção não trouxe áudio. Escolha outra fonte ou importe um arquivo.” | Nenhuma faixa de vídeo fica ativa |
| Escuta ativa | Indicador persistente, origem, tempo e botão Parar | Uma ação encerra a sessão pelo aplicativo ou navegador |
| Baixa confiança | “Acorde incerto” e opção de revisar | Silêncio, incerteza e pausa têm textos distintos |
| Sem conexão | “Alterações só nesta sessão” com exportar e tentar novamente | Navegar para fora exige aviso enquanto houver pendências |
| Conflito | Mostrar versões e opções de recarregar ou salvar cópia | Não sobrescrever a revisão mais recente |

🔵 Preservar a galeria, o retorno ao estudo pausado e as funções musicais por texto. 🟢 Definir tokens de cor, foco, espaçamento e tipografia compartilhados por player, cards, diálogos e instrumentos. Incluir estados ocupado, desabilitado e erro. Para o aluno, fundamental, terça e quinta devem continuar distinguíveis sem cor.

Usar [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) como referência. Verificar contraste de texto normal de 4,5∶1, foco visível, zoom, redução de movimento, alvos de pelo menos 24 × 24 CSS px salvo exceções e meta interna de 44 × 44 para controles musicais. Não anunciar cada atualização de 116 ms em leitor de tela. Oferecer resumo estável e lista navegável equivalente ao canvas. O atalho de espaço deve respeitar campos e controles nativos.

## Parte II — Tecnologia e funcionalidades musicais

<a id="c07"></a>

### 07 · Arquitetura, TypeScript e organização do código

🔵 **Manter a migração incremental.** A coexistência de JS e TS permite testar domínio, áudio e interface em etapas. O [Vite](https://vite.dev/guide/features.html#typescript) transpila. O verificador de tipos e os testes conferem propriedades diferentes. Usar [TypeScript estrito](https://www.typescriptlang.org/tsconfig/strict.html) em novos módulos e validar JSON em execução.

| Fronteira sugerida | Responsabilidade | Risco e teste |
| --- | --- | --- |
| `types/` e domínio musical | Evento, acorde, origem, revisão e unidades de medida | Distinguir segundos, milissegundos, pulsos e números MIDI |
| `engines/` e workers | Relógio, janelas, análise e descarte | Mensagens discriminadas por tipo e sessão. Descartar resposta atrasada |
| `importers/` | MIDI, cifras, MusicXML, Guitar Pro | Validar limites, andamento, repetição e eventos desconhecidos |
| `services/` | Auth, biblioteca, armazenamento e referências | Dependências opcionais, respostas inválidas, modo sem credencial |
| `components/` e hooks | Estado de tela e ciclo de vida do áudio | Migrar componentes pequenos antes de Study, Mixer e raiz |

A estrutura acima é proposta. Não mover arquivos em massa. Ao migrar `src.jsx` conferir [index.html](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/index.html), [pack.mjs](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/pack.mjs), imports dos testes e cache. O [gerador PWA](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/pwa.mjs) depende do nome do artefato do worker. Testar tanto a raiz quanto `/entrenotas/`. Separar as declarações de DOM e worker quando houver conflito de escopo. Só retirar `allowJs` depois de revisar dependências residuais e scripts deliberadamente mantidos em JS.

<a id="c08"></a>

### 08 · Motor musical unificado e fontes de entrada

🟢 O contrato central é **estudo versionado**. Um adaptador declara o que consegue fazer. Um link de referência não fornece amostras ao analisador. Uma entrada ao vivo não oferece busca retroativa por padrão.

```mermaid
flowchart LR
  F[Arquivo autorizado] --> D[Decodificar]
  M[Microfone ou aba autorizada] --> W[AudioWorklet e fila limitada]
  D --> A[Analisador local]
  W --> A
  I[MIDI, cifra ou partitura] --> N[Normalizar eventos]
  A --> N
  N --> E[Estudo versionado]
  E --> T[Relógio da sessão]
  T --> V[Notas, instrumentos e cursor]
  V --> C[Correções por ID]
  C --> E
  R[Referência externa] --> L[Link ou player oficial isolado]
```

| Entrada | Relógio e controle | Saída esperada |
| --- | --- | --- |
| Arquivo local | Tempo do player, pausa, busca, velocidade e loop conforme suporte | Áudio local e análise completa |
| MIDI e notação | Pulsos, mapa de andamento e sintetizador ou marcações | Eventos explícitos. Não inferir tempo exato de cifra solta |
| Microfone, interface ou aba autorizada | Contador de amostras e início da fonte | Eventos incrementais, confiança e fim da sessão |
| Biblioteca | Retomar revisão e posição | Eventos mesmo sem arquivo. Pedir nova associação para ouvir o original |
| Spotify, YouTube ou outro catálogo | Player oficial independente | Referência removível, sem alimentar o motor musical |

O formato incluiria versão, ID de estudo, origem, duração, andamento, compasso, tonalidade, revisão e eventos com ID estável, início e duração em segundos, valor, proveniência e confiança quando aplicável. Preservar pulsos se fornecidos. Guardar estimativa e edição separadas. Ao reanalisar, sinalizar correções sem correspondência segura em vez de aplicá-las por índice.

**Exemplo de consistência.** Se o aluno corrige um evento e depois insere outro antes dele, a correção segue o ID original. Ao buscar o início de um loop, recalcular o evento ativo a partir do relógio. Usar animação apenas para desenhar. Ao trocar de fonte, invalidar a sessão anterior, cancelar tarefas, parar faixas, desconectar nós e revogar URLs temporárias.

<a id="c09"></a>

### 09 · Captura, processamento e qualidade de áudio

**Captura própria ou autorizada.** A [API getDisplayMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia) solicita uma superfície visual e pode oferecer áudio. A seleção cabe ao usuário. O suporte varia com navegador, sistema, fonte e permissão. O navegador pode devolver apenas vídeo ou áudio silencioso. Não há garantia de acesso a qualquer aba, de estéreo, taxa fixa, ausência de processamento ou latência zero.

| Alternativa | Avaliação | Benefício, limite e teste |
| --- | --- | --- |
| Arquivo MP3, WAV, FLAC ou OGG | 🔵 Manter decodificação local | Testar formatos e codecs no navegador alvo, informar falha e preservar importação MIDI. PCM decodificado não recupera perdas do MP3 |
| Microfone e interface USB | 🔵/🟡 Ampliar gradualmente | Permissão e dispositivo selecionado. Verificar taxa real, ganho, ruído, troca e desconexão |
| Aba própria com exercício autorizado | 🟡 Provar primeiro no desktop | Gesto explícito em contexto seguro, indicação contínua, imagem descartada, nenhum retorno duplicado à saída. Encerrar também pelo seletor nativo |
| Áudio geral do sistema | 🟠 Adiar | Pode incluir conversas e notificações. Priorizar a superfície de menor alcance e oferecer alternativa local |
| Trecho de execução própria em memória | 🟡 Testar após a escuta | Exigir ação distinta de gravar, limite visível, prévia, descarte e análise posterior. Medir codec real do MediaRecorder e falha de decodificação |
| Espectro, nível, forma de onda, equalizador e LUFS | 🟡 Medidor simples, 🟠 cadeia completa | FFT ajuda a inspecionar frequências. Medir loudness exige ponderação e integração como em [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770). Separar monitoramento de análise |

**Caminho incremental proposto.** [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) entrega amostras. [AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet) coleta blocos, sem inferência pesada na thread de áudio. Worker persistente recebe blocos numerados em fila limitada, reduz canais e reamostra com filtro. Consolidar eventos sobrepostos e descartar blocos antigos sob saturação com aviso. Na parada, liberar recursos mesmo após falha ou permissão que chegou tarde.

O pipeline atual usa o arquivo inteiro, `OfflineAudioContext` mono a 22.050 Hz e processamento por janelas. Uma janela de 43.844 amostras cobre cerca de **1,99 s** e um avanço de 36.164 cobre **1,64 s**. Esses números sozinhos não dão a latência da tela. Medir espera da janela, fila, inferência e pintura. Se a fila crescer continuamente, reduzir a carga ou oferecer análise depois do trecho.

**Orçamento físico.** A 44.100 amostras/s, dois canais e 4 bytes por amostra, o PCM Float32 representa 352.800 bytes/s, cerca de 2,82 Mbit/s ou 1,27 GB por hora. Dez minutos a 48 kHz estéreo ocupam 230,4 MB sem contar cópias. FLAC preserva o sinal que recebe, com taxa variável. Opus a 320 kbit/s usa cerca de 144 MB/h e é com perdas. Esses números ilustram por que manter amostras no dispositivo. Nenhum deles certifica fidelidade da origem.

<a id="c10"></a>

### 10 · Reconhecimento de notas, acordes, BPM e tonalidade

| Técnica | Uso e estágio | Custo e falha provável | Teste que distingue as opções |
| --- | --- | --- | --- |
| [Pitchy](https://github.com/ianprime0509/pitchy) e detecção monofônica | 🔵 Instrumento isolado | Baixo. Ruído e harmônicos podem deslocar oitava | Erro em cents, tempo até nota estável e falsos positivos no silêncio |
| [Basic Pitch TS](https://github.com/spotify/basic-pitch-ts) e [TensorFlow.js](https://www.tensorflow.org/js) | 🔵 Arquivo polifônico, 🟡 fluxo incremental | Médio/alto. Modelo, buffers e aquecimento competem com a interface | Precisão, revocação e F1 de nota com tolerância de início declarada, p50/p95 e memória |
| FFT, energia por classe de altura e regras de [Tonal](https://github.com/tonaljs/tonal) | 🔵 Regras atuais, 🟡 ampliar contexto | Computação baixa. Baixo invertido e nota de passagem confundem a fundamental | Acerto de acorde ponderado por duração e fração sem resposta |
| Ataques e pulsos para BPM | 🟡 Estimar após contexto suficiente | Tempo pela metade ou em dobro, rubato | Desvio de BPM e erro de pulso separados. Preservar mapa MIDI |
| Perfis de tonalidade e análise funcional | 🔵 Estimativa maior, 🟡 menor e modulações | Relativas compartilham notas, trechos curtos são ambíguos | Casos em modo menor, mudança de centro e possibilidade de abstenção |
| Máscaras espectrais locais | 🔵 Três camadas aproximadas | Baixo custo e vazamento entre fontes | Comparar ataques, graves e sustentação com escuta cega |
| [Demucs](https://github.com/facebookresearch/demucs) | 🔵 Opcional local, 🟢 cancelamento efetivo | Memória, pesos, tempo, manutenção do projeto de origem | Comparar com pistas próprias isoladas, medir tempo/áudio e confirmar limpeza |
| WASM, CPU e WebGPU | 🔵 WASM com retorno à CPU, 🟡 GPU | Compatibilidade, energia e compilação inicial | Mesmo conjunto em cada caminho, medindo primeira e segunda execuções |

Hoje a visualização agrega aproximadamente 116 ms e destaca até seis notas. A harmonia procura principalmente tríades maiores, menores e diminutas em intervalos de meio segundo. Esse recorte visual não é resolução de transcrição. Testar inversões, sétimas, extensões e acordes suspensos separadamente. Penalizar uma identificação errada com muita confiança mais do que uma resposta incerta. Usar rótulos qualitativos até calibrar probabilidades com exemplos anotados.

<a id="c11"></a>

### 11 · Instrumentos, cifras, partituras, MIDI e tablaturas

| Recurso | Recomendação para estudo | Limite ou critério |
| --- | --- | --- |
| Piano, violão, baixo, tríades, CAGED e círculo das quintas | 🔵 Manter explorações, 🟢 sincronizar funções | Mesma fundamental, terça e quinta por texto, teclado, braço e som. Respeitar tessitura e explicar posições parciais |
| Metrônomo, repetição, velocidade e transposição | 🔵 Preservar A–B. 🟡 Testar pulsação, treino lento e transposição global | Não confundir alterar andamento com mudar altura. Manter partitura, cifra e som coerentes |
| Cifras em texto e marcação | 🔵 Manter edição. 🟢 Revisão de âncoras e sugestões | Preservar texto autorizado, deslocamentos, repetições e correções após reabrir |
| MIDI | 🔵 Importar eventos, 🟡 exportar | Preservar canais, tempo, duração e dinâmica. Conferir ida e volta com [Tone.js MIDI](https://github.com/Tonejs/Midi) |
| MusicXML | 🔵 Renderizar com [OpenSheetMusicDisplay](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay), 🟡 exportar | Renderizador não fornece catálogo. Exportação exige quantização, vozes, pausas e compassos. Ver [MusicXML 4.0](https://www.w3.org/2021/06/musicxml40/) |
| Guitar Pro e tablatura | 🔵 Importação com [alphaTab](https://www.alphatab.net/), 🟡 afinação alternativa e capotraste | Conferir corda, casa, posição sugerida e origem da digitação. Não garantir reconstrução única pela altura |
| PDF, PNG e JPEG | 🔵 [Audiveris](https://github.com/Audiveris/audiveris) opcional local | Reconhecimento óptico de música impressa exige revisão de partes e compassos. Não prometer manuscritos |
| Alinhamento sugerido e DTW | 🟡 Testar refinamento com âncoras | Limitar memória, detectar repetição e permitir desfazer. Medir desvio do cursor em mudanças de andamento |

O critério musical é atravessar uma mudança de compasso, corrigir um acorde, repetir o trecho e reencontrá-lo nas quatro visualizações depois de fechar e abrir. Pauta simplificada de alturas e partitura rítmica completa exigem expectativas diferentes.

<a id="c12"></a>

### 12 · Spotify, OAuth PKCE, Soloist, YouTube e outras integrações

**Parecer para esta avaliação.** Manter Spotify e YouTube como referências em estudo. Não incluir reprodução integrada, controle ou captura de catálogo como novo compromisso da release. Permissão de navegador e credenciais pessoais não concedem direitos de análise, sincronização, treinamento ou redistribuição.

| Integração | Caminho aceitável para investigar | Limite decisivo |
| --- | --- | --- |
| Spotify Web API | ⚪ Busca, identificação, capa atribuída, link e estado de reprodução quando concedidos | Validar acesso do app e regras de exibição, cache, uso comercial e associação com conteúdo musical. Não presumir letras, BPM ou áudio |
| Web Playback SDK e controle remoto | 🟠 Rever demanda por reprodução oficial e comandos | Premium, dispositivo ativo, escopos e políticas. Manter isolado do relógio de estudo |
| Soloist pessoal | ⚪ Estudar como receptor oficial e controle local separado | A [chave pessoal](https://developer.spotify.com/personal/documentation/soloist) requer Premium e permanece com o usuário. Áudio toca na máquina do receptor |
| YouTube | ⚪ Link validado ou [IFrame oficial](https://developers.google.com/youtube/iframe_api_reference) com controles permitidos | Respeitar incorporação, visibilidade e [políticas do YouTube](https://developers.google.com/youtube/terms/developer-policies). Sem extrair áudio, baixar ou contornar restrições |
| Amazon Music, Deezer e Tidal | ⚪ Rever cadastro, região, APIs e termos por serviço | Não inferir acesso por haver player web. Não anunciar captura universal |
| [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) e [AcoustID](https://acoustid.org/webservice) | 🔵 Manter consulta local opcional. Verificar ISRC e confirmar a gravação | Limitar consultas, identificar cliente e rever condições comerciais. Título e impressão acústica também saem do dispositivo quando consultados |
| [IMSLP](https://imslp.org/wiki/IMSLP:Copyright_Made_Simple) | ⚪ Referência de partituras | Obra, edição, gravação, licença e jurisdição precisam ser analisadas individualmente |

**Revisão dos exemplos de OAuth.** O [fluxo PKCE oficial](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow) usa `https://accounts.spotify.com/authorize`, `https://accounts.spotify.com/api/token` e `https://api.spotify.com/v1`. Os exemplos com `spotify.com{path}` ou IP incompleto falham. Registrar a URL exata, como `https://jonathanbenicio.github.io/entrenotas/` ou `http://127.0.0.1:5173/` quando essa for a raiz real. Confirmar as [regras de redirecionamento](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri) após qualquer troca de domínio.

- Se aprovado, Client ID público no build, PKCE S256, verificador aleatório por sessão e `state` de uso único. Validar o retorno, tratar cancelamento e limpar parâmetros. Distinguir o provedor de autenticação antes de consumir o código do Supabase ou Spotify. Evitar dupla troca no StrictMode.
- Preferir tokens de curta duração em memória. Tratar [renovação](https://developer.spotify.com/personal/documentation/web-api/concepts/refresh-tokens) com exclusão de chamadas concorrentes, rotação e desconexão. `invalid_grant` exige novo login. Falha de rede deve preservar uma opção de retomar. A documentação consultada indica 180 dias a partir da autorização para refresh tokens de apps do Dashboard. Prever nova autorização.
- Pedir apenas escopos justificados. Avaliar `user-read-currently-playing` ou `user-read-playback-state` para leitura. `user-modify-playback-state` só se houver controle aprovado. Tratar 204, 401, 403 e 429 com `Retry-After`. Consultar a cada quatro segundos geraria 900 pedidos por hora por sessão. Suspender em segundo plano.
- Comparar [Personal](https://developer.spotify.com/personal) com compartilhamento anunciado para até cinco usuários e [Business](https://developer.spotify.com/business) com verificação e aprovação. Confirmar elegibilidade e contagem de usuários no painel antes de abrir um piloto público.

**Cuidado com a data.** A página de [política do Spotify](https://developer.spotify.com/policy) consultada indica vigência em **7 de janeiro de 2027**, posterior ao corte desta análise. Ela explicita restrições à análise. Não usá-la como prova de vigência em dezembro. Conferir a versão aplicável dos [termos](https://developer.spotify.com/terms) e eventuais permissões por escrito antes de aprovar uma integração.

A [API WebSocket do Soloist](https://developer.spotify.com/personal/documentation/soloist/reference/websocket-api) transporta comandos e eventos JSON. Não entrega PCM e não inclui autenticação, validação de origem ou TLS. A [distribuição oficial](https://developer.spotify.com/personal/documentation/soloist/reference/downloads-and-updates) orienta a não redistribuir binários e informa expiração de builds após 90 dias da compilação. 🔴 Descartar empacotamento do binário, coleta de chaves, retransmissão de catálogo e promessa de som bit-perfect. Hospedar o serviço na conta do usuário mantém as mesmas questões contratuais.

<a id="c13"></a>

### 13 · Inteligência artificial e professor musical

| Alternativa | Decisão | Custos e privacidade |
| --- | --- | --- |
| Regras locais | 🔵 Resposta básica e verificável | Sem custo de API. Explicitar nota, intervalo, função e próxima ação |
| [Ollama](https://docs.ollama.com/) | 🔵 Opcional com serviço local | Imagens, pesos e memória do usuário. Conferir licença do modelo e disponibilidade |
| [OpenRouter](https://openrouter.ai/docs/faq) | 🔵 Opcional mediante prévia | Cotas e política de dados dependem da rota. Usar chave revogável em memória no navegador ou segredo de servidor |
| [WebLLM](https://webllm.mlc.ai/) | 🟡 Piloto em WebGPU compatível | Pesos externos ao build padrão e cerca de 1 GB de memória gráfica no experimento atual. Verificar f16, cache e aquecimento |
| [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | 🟡 Simular se houver demanda gerenciada | Alocação consultada de 10 mil Neurons/dia e US$ 0,011 por mil adicionais em plano aplicável. Conversão varia por modelo, sem equivalência fixa com tokens |

**Professor sugerido.** Registrar, por opção do aluno, erros de intervalo e tentativas por objetivo. Escolher uma dificuldade recorrente, propor exercício curto, comparar a segunda tentativa e permitir ignorar a sugestão. Avaliar retenção após uma semana. Uma regra musical validada determina o resultado. O texto gerado explica o raciocínio e precisa admitir dúvida.

Enviar somente contexto mínimo revisável, como tipo de erro e nível, sem gravação, letra, identificação pessoal ou catálogo protegido. Tratar texto de arquivos importados como dados. Sanitizar Markdown, limitar tokens e repetições, permitir cancelar e retornar às regras em falha, lentidão ou indisponibilidade. Verificar respostas contraditórias com um conjunto de casos revisados por músico.

<a id="c14"></a>

### 14 · Supabase, biblioteca, sincronização e colaboração

🟢 **Supabase como fonte principal da nova biblioteca.** Começar vazia. Não importar automaticamente IndexedDB, manter escrita dupla ou apagar dados antigos por iniciativa da nova interface. O visitante trabalha em memória e pode exportar. O cache offline da aplicação não equivale a uma biblioteca remota disponível offline.

| Camada | Desenho recomendado | Dependência ou teste |
| --- | --- | --- |
| [Auth](https://supabase.com/docs/guides/auth) | E-mail primeiro, Google e GitHub depois. Conta dispensável para estudar | Verificar URL de retorno, expiração, troca de conta, entrega de e-mail e limites de SMTP |
| PostgreSQL | `studies` com proprietário e revisão, `analyses` com versão e JSONB, `annotations` por análise e ID de evento | Índice por proprietário e atualização. Listar metadados e carregar conteúdo ao abrir |
| [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) | Checar dono e vínculo nas tabelas filhas, incluindo escrita e troca de proprietário | Testar contas A e B e acesso anônimo diretamente pela API. Revisar privilégios de funções expostas |
| Revisões | Escrita condicional atômica por revisão esperada, incluindo filhos quando necessário | Zero linhas alteradas indica possível conflito. Oferecer recarregar ou duplicar |
| [Storage](https://supabase.com/docs/guides/storage/security/access-control) | 🟡 Bucket privado para anexos autorizados com adesão por arquivo | Conferir tipo, tamanho, caminho, expiração de URL e remoção de órfãos. Áudio desligado por padrão |
| [Realtime](https://supabase.com/docs/guides/realtime) | 🟡 Notificar mudanças após autorização por estudo | Testar revogação com canal já aberto. Revalidar no servidor a cada acesso, limitar mensagens |
| Edge Functions | 🟠 Apenas segredos, operações privilegiadas ou webhooks futuros | Evitar duplicar a API normal de dados. Validar JWT, idempotência e limite de uso |

**Evolução do modelo.** Perfis, preferências, sessões de prática, playlists e relação ordenada de estudos atendem P2. Considerar tabelas próprias para partituras, tablaturas e faixas só se houver consultas ou permissões específicas. Evitar duplicar `library` e `tracks` quando o próprio estudo já representa a unidade salva. JSONB reduz viagens por evento, mas correções frequentes de um documento grande ampliam escrita. Medir tamanho serializado e avaliar partição por trecho.

**Colaboração.** Dono convida, altera papéis e revoga. Leitor consulta, editor altera por revisão e nenhum dos dois transfere propriedade. Manter histórico mínimo e sinalizar conflito de edição. Testar revogação em duas abas e impedir novos downloads. Uma cópia já baixada não pode ser recolhida remotamente. Sem rede, avisar que fechar a sessão pode perder edições e oferecer exportação explícita. Não afirmar recuperação sem um ensaio de restauração.

## Parte III — Infraestrutura e engenharia

<a id="c15"></a>

### 15 · Cloudflare e provedores freemium

**Decisão de hospedagem.** 🔵 Conservar GitHub Pages durante a avaliação. 🟡 O primeiro candidato à troca é Workers Static Assets com Supabase. A aplicação já pode servir arquivos estáticos. Migrar só tem valor se resolver uma restrição mensurável de distribuição, domínio, rotas, segurança ou operação comercial.

| Provedor e fonte oficial | Oferta e limites observados | Efeito para o EntreNotas |
| --- | --- | --- |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Site até 1 GB, limite flexível de 100 GB/mês de banda e restrições para negócios e SaaS | 🔵 Baixa operação para a versão aberta. Reavaliar antes de venda. Manter base `/entrenotas/` |
| [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Requisições puramente estáticas gratuitas e ilimitadas segundo a página. [Limites](https://developers.cloudflare.com/workers/platform/limits/) de 25 MiB por arquivo e 20 mil arquivos no Free | 🟡 O maior artefato observado em dist tem cerca de 5,9 MiB e o worker de análise, 3,9 MiB. Rotas que invocam código têm outra medição. Não incluir pesos grandes sem revisar |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) | 500 builds por mês no Free, limites de tamanho e funções | 🟡 Alternativa estática. Preferir um pipeline só. [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) oferece 3 mil minutos/mês no Free, uma execução simultânea e teto por build |
| [Netlify](https://www.netlify.com/pricing/) | Free de 300 créditos/mês na oferta consultada, produção a 15 por deploy, banda a 20/GB e requisições a 2/10 mil | 🟡 Bom para prévias. Quatro deploys, 10 GB e 100 mil pedidos somam 280 créditos antes de outros usos. Confirmar plano da conta |
| [Vercel](https://vercel.com/pricing) | [Hobby](https://vercel.com/legal/terms) voltado ao uso pessoal e não comercial | 🟠 Prévia se elegível. Rever plano para Pro comercial e não duplicar builds |
| [Render](https://render.com/docs/free) | [Sites estáticos](https://render.com/docs/static-sites) e serviços web têm regras distintas. Serviço Free pode dormir após 15 min sem tráfego de entrada | 🟡 API leve eventual. Medir partida a frio, build e transferência. Inadequado como garantia de sessão contínua |
| [Railway](https://railway.com/pricing) | Oferta de teste e créditos mensais sujeitos ao plano, recursos pequenos no Free, Hobby com uso mínimo de US$ 5 | 🟡 Contêiner leve sob demanda. Confirmar crédito recorrente, memória e suspensão no painel antes de estimar custo zero |
| [Koyeb](https://www.koyeb.com/docs/reference/instances) | Instância gratuita pequena, 512 MB RAM, 0,1 vCPU e disco de 2 GB, para experiência | 🟠 Insuficiente para dimensionar separação pesada |
| [Fly.io](https://docs.fly.io/about/free-plan) e [Oracle Cloud](https://www.oracle.com/cloud/free/) | Créditos, elegibilidade, capacidade regional, cartão e arquitetura de VM condicionam o uso | ⚪ Validar oferta por conta. Não assumir servidor permanente gratuito |

**Cloudflare e Supabase juntos.** Separar as responsabilidades evita dois bancos de verdade. Estáticos e cache público na borda, Auth e dados privados no Supabase. Um Worker pode proteger uma operação que exija segredo, desde que valide o usuário e limite abuso. Não fazer proxy de todas as leituras nem armazenar resposta privada em cache compartilhado.

| Serviço opcional | Escolha | Condição para rever |
| --- | --- | --- |
| [R2](https://developers.cloudflare.com/r2/pricing/) | 🟠 Manter Storage inicialmente | Projetar economia de saída contra custo por operação, assinatura de links e regras de acesso duplicadas |
| [D1](https://developers.cloudflare.com/d1/) e [KV](https://developers.cloudflare.com/kv/) | 🔴 Duplicar biblioteca. 🟠 KV para configuração pública | Necessidade demonstrada de leitura distribuída sem dados privados |
| [Queues](https://developers.cloudflare.com/queues/) e [Durable Objects](https://developers.cloudflare.com/durable-objects/) | 🟠 Adiar | Fila assíncrona ou coordenação que o banco e Realtime não atendam |
| [Turnstile](https://developers.cloudflare.com/turnstile/) e [Web Analytics](https://developers.cloudflare.com/web-analytics/) | 🟡 Testar se houver abuso ou lacuna de medição | Validar token no servidor e revisar privacidade e acessibilidade |
| [Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) e Access | ⚪ Avaliar somente para serviço pessoal autenticado | Operação de identidade, domínio, origem e revogação. Um túnel sozinho não autoriza clientes |

**Ensaio reversível.** Gerar `dist/` com base correta, conferir MIME de WASM, tamanho máximo, rotas diretas, cache, workers, CORS, CSP e retorno de login. Testar atualização do service worker e sessão visitante no novo domínio, que possui armazenamento de origem distinto. Em homologação usar dados sintéticos e endereço de retorno específico. Comparar primeira carga e custo. Manter a versão anterior disponível até comprovar que o retorno funciona sem perder revisões. Nenhuma publicação faz parte deste parecer.

<a id="c16"></a>

### 16 · Docker, BYOS e servidores próprios

🔵 **Docker local é uma extensão opcional.** O [Compose atual](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/compose.yaml) combina frontend e API local com perfis de áudio, leitura de partituras e inferência. Manter descoberta por capacidades para distinguir recurso ausente, serviço indisponível e modelo ainda não instalado.

| Modo | Vantagem | Responsabilidade e custo |
| --- | --- | --- |
| Navegador | Começo imediato, sem administração | Dispositivo paga CPU, bateria e memória. Usar análise simplificada em limitação |
| Docker local | Demucs, Audiveris e Ollama sob controle do usuário | Downloads, versões, RAM, energia e compatibilidade Linux x86-64. Demucs pede pelo menos 4 GB livres na orientação atual |
| BYOS em outra máquina | 🟡 Compartilhar capacidade de um computador próprio com outro dispositivo | TLS, autenticação, atualizações, direitos sobre o conteúdo e transferência ficam com o operador |
| Serviço gerenciado | 🟠 Pode atender aparelhos fracos | Privacidade, suporte, fila, limpeza, faturamento, GPU e picos ficam com o projeto |

O cancelamento de uma requisição HTTP no navegador pode deixar um processo de separação ativo. Identificar a tarefa no servidor, limitar tempo e concorrência, interromper o processo e limpar temporários em sucesso, erro e cancelamento. Confirmar que o trabalho seguinte inicia. O teste de máscaras com ONNX descrito no [README](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/README.md) não demonstra inferência completa de Demucs no navegador.

Uma instalação remota exigiria isolamento por usuário, segredos externos à imagem, limites explícitos, imagens fixadas e atualização de dependências. Verificar x86-64 e ARM64 em separado. Não contar com placa de som, GPU, volume persistente ou política de suspensão idêntica entre provedores. Mesmo sem fatura de nuvem, energia mensal pode ser estimada por potência adicional em kW × horas × tarifa local.

<a id="c17"></a>

### 17 · 1-Click Deploy Button e EntreNotas Bridge

🟡 **1-Click Deploy Button** merece uma prova independente para um serviço auxiliar legítimo, por exemplo um diagnóstico de capacidades com dados fictícios. Um botão inicia o processo na conta do usuário. Continuam necessários login, leitura da oferta, escolha de região, configuração de segredos, confirmação de cobrança e teste de remoção.

| Destino | Mecanismo a avaliar | Veredito |
| --- | --- | --- |
| [Deploy to Render](https://render.com/docs/deploy-to-render) | Blueprint `render.yaml` com imagem, porta, saúde e segredos gerados | 🟡 Primeiro ensaio pela configuração versionada. Verificar retomada após suspensão |
| [Railway Templates](https://docs.railway.com/templates) | Template publicado com variáveis e serviço | 🟡 Segundo ensaio se houver necessidade de comparar experiência e teto de gasto |
| [Deploy to Koyeb](https://www.koyeb.com/docs/build-and-deploy/deploy-to-koyeb-button) | Botão de implantação de serviço | 🟠 Provar memória e limites antes de oferecer |
| [Fly.io](https://fly.io/docs/launch/) | `fly.toml` e fluxo CLI | ⚪ Não foi comprovado botão equivalente para esse caso. Evitar anunciar paridade |
| [Deploy to Cloudflare](https://developers.cloudflare.com/workers/platform/deploy-buttons/) | Implantação de Worker via repositório | 🟡 Adequado a função web leve. Não assumir compatibilidade com contêiner de áudio |
| [Oracle Resource Manager](https://docs.oracle.com/en-us/iaas/Content/ResourceManager/Tasks/deploybutton.htm) | Pilha Terraform | 🟠 Maior custo de administração e avaliação de permissões |

**EntreNotas Bridge como hipótese separada.** Avaliar se há ação necessária que a API local atual não cobre. Um eventual `entrenotas-bridge`, distribuído como CLI TypeScript ou imagem própria, adicionaria outro produto para atualizar. Comparar primeiro com extensão do FastAPI já existente. Possíveis clientes futuros incluem controle de acervo próprio em VLC, MPD ou Jellyfin, com permissões específicas.

- 🟡 Para controle autorizado, estudar somente comandos permitidos e estado validado. Exigir origem aceita, autenticação antes de comandos, confirmação explícita da sessão, expiração, limite de mensagens e desconexão revogável.
- 🔴 Descartar token fixo, URL com segredo, preenchimento automático de credenciais no armazenamento persistente e porta local exposta à internet. Preferir pareamento temporário. Uma URL `wss://https://…` é inválida. HTTPS para WebSocket sem TLS pode ser bloqueado conforme a origem e o navegador.
- 🟠 Para mídia própria, comparar a necessidade de transporte com envio de eventos reduzidos. Uma prova de transporte teria de medir atraso, perda, ordenação, congestionamento, memória e compatibilidade de codec. O custo de PCM está no [capítulo 09](#c09).
- 🔴 Não oferecer pacote que redistribua Soloist, recolha chaves pessoais ou capture e retransmita gravações de streaming. BYOS muda o operador, sem resolver os direitos sobre o conteúdo.

**Critério de continuidade.** Um participante deve conseguir instalar em conta de teste, identificar eventual cobrança, conectar, revogar e apagar o serviço e os volumes sem intervenção do mantenedor. Se o fluxo exigir credenciais do usuário nas mãos do projeto, parar a experiência.

<a id="c18"></a>

### 18 · Segurança, privacidade, LGPD e direitos autorais

A [LGPD](https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-norma-pl.html) e a [Lei de Direitos Autorais](https://www2.camara.leg.br/legin/fed/lei/1998/lei-9610-19-fevereiro-1998-365399-norma-pl.html) são referências brasileiras. Validar as bases legais, os contratos e eventuais transferências internacionais com orientação qualificada antes da operação pública. A autorização técnica de microfone não define base legal nem substitui direitos sobre a gravação.

| Dado | Fluxo mínimo proposto | Retenção e controle |
| --- | --- | --- |
| Amostras, voz e tela | Sessão local. Descartar imagem, sem telemetria de conteúdo | Parar e liberar buffers ao sair. Se gravar material próprio, exigir nova ação e descarte acessível |
| Conta, título, eventos, erros e anotações | Só enviar ao salvar ou ativar histórico | Definir prazo, acesso, correção, exportação e exclusão. Informar exceções de backup |
| Impressão acústica, busca e IA | Prévia por destino e finalidade | Evitar nomes de arquivos e identificadores. Rever retenção do terceiro e recusar sem perder o estudo |
| Diagnóstico | Métricas mínimas opcionais, conforme [plano de dados](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/roadmap-dados.md) | Sem áudio, títulos, tokens ou URLs privadas. Definir expiração e retirada |
| Turmas e menores | 🟠 Antes de piloto escolar, avaliar responsáveis, melhor interesse e papéis de tratamento | Limitar visibilidade por turma, proibir ranking público padrão e registrar solicitações |

**Controles essenciais.** No frontend, só configuração pública como `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Segredos administrativos e chaves de pagamento ficam no servidor. Aplicar privilégio mínimo, RLS, verificação de origem, CSP e proteção contra XSS. Validar tamanho, formato, descompressão de arquivos compactados e conteúdo de XML. Limitar abusos e testar restauração e revogação. Definir responsável e procedimento para incidente, avaliação de impacto e comunicações aplicáveis.

**Licenças.** A [licença MIT do repositório](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/LICENSE) cobre o código pertinente. Os [avisos de terceiros](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/public/THIRD-PARTY.txt) e o [lockfile](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/package-lock.json) devem acompanhar a revisão de cada distribuição.

| Família | Indicação da revisão | Consequência |
| --- | --- | --- |
| Basic Pitch, TensorFlow.js e WebLLM | Apache-2.0 nos componentes consultados | Preservar licença e avisos aplicáveis. Conferir pesos individualmente |
| Pitchy, Tonal e MIDI | MIT nos pacotes consultados | Preservar atribuição e texto de licença |
| OSMD, alphaTab e fontes | BSD-3-Clause, MPL-2.0 e OFL conforme artefato | Examinar arquivos alterados sob MPL e obrigações de fontes antes de redistribuir |
| Audiveris, FFmpeg, Demucs e modelos | [Audiveris](https://github.com/Audiveris/audiveris) sob AGPL, [FFmpeg](https://ffmpeg.org/legal.html) varia conforme o build, Demucs e pesos exigem verificação separada | Revisar distribuição, modificações, acesso via rede e avisos da imagem antes de ofertar BYOS |

A licença do código não concede direitos sobre gravações, edições, letras ou catálogos. Não usar conteúdo de terceiros para treinar modelos ou montar exemplos sem autorização. Um estudo compartilhado requer análise de origem, mecanismo de denúncia e retirada antes de abertura pública.

<a id="c19"></a>

### 19 · Performance, observabilidade, testes e qualidade

**Ponto de partida.** O [registro histórico](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/ROADMAP.md) informa, em perfil móvel emulado, análises de 9,08 s para 88,76 s de áudio e de 18,08 s para 211,77 s. São medições anteriores de arquivo. Não demonstram precisão, desempenho contínuo ou equivalência em iPhone e Android reais. A [execução de CI consultada](https://github.com/JonathanBenicio/entrenotas/actions/runs/53011306554) cobre verificações automatizadas da base. A [matriz física](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/VALIDACAO-MOVEL.md) permanece uma pendência.

| Verificação proposta | Método e sinal de falha |
| --- | --- |
| Domínio musical | Senoide de 440 Hz, silêncio, ruído, eventos MIDI sintéticos, mudança de andamento, acorde ambíguo e correção por ID. Marcar desvios por classe |
| Captura de aba própria | Chrome e Edge desktop, comparar Firefox e Safari, sistema e versão registrados. Recusar, compartilhar sem áudio, parar externamente e trocar de fonte |
| Desempenho sustentado | Três rodadas de 10 min por aparelho, execução fria e quente. Registrar atraso p50/p95, fila, blocos descartados, memória de pico e bateria |
| Critério de piloto | Hipóteses de p95 até 250 ms para feedback monofônico e até 2,5 s para indicação harmônica. Acima disso, rotular como análise posterior e ouvir alunos antes de prometer tempo real |
| Compatibilidade física | Android e iPhone com microfone, interrupção, segundo plano, orientação e retomada. Registrar indisponibilidade de captura como tal |
| Biblioteca | Dois usuários e dois dispositivos, RLS de leitura e escrita, rede ausente, conflito, exclusão e remoção de acesso ativo |
| Regressão de PWA | Revisar [teste de biblioteca](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/library.test.mjs) e [teste offline](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/pwa.test.mjs) que assumem persistência local. Manter teste do shell sem rede separado de edição remota |
| Serviços opcionais | API desligada, timeout, cancelamento efetivo, falha de IA, modelo ausente e retomada sem Docker |
| Dois MP3 privados | Apenas previstos no [plano local](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/plano-testes.md) como MP3-A e MP3-B. Sem nova execução, upload, anexação ao Git ou inclusão em CI nesta avaliação |

Para alterações de código, seguir Node.js 22+, `npm ci` em instalação limpa e `npm run typecheck`. Com `npm run dev -- --strictPort` ativo, rodar `npm test`, `node mobile.mjs` para UI e `npm run build`. Reservar `npm run pages` para publicação intencional. Mudanças só de Markdown pedem revisão de conteúdo, navegação, tabelas e cálculos.

**Observabilidade proporcional.** Medir localmente primeiro. Inspecionar duração do processamento por duração de entrada, número de sessões interrompidas, taxa de retomada, tamanho real por estudo e tráfego de saída por abertura. Se houver coleta, separar desempenho e hábitos de estudo, minimizar atributos e nunca registrar conteúdo. Tratar ausência de telemetria como dado desconhecido.

<a id="c20"></a>

### 20 · Plugins, automações e fluxo de desenvolvimento

O [fluxo de desenvolvimento](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/fluxo-desenvolvimento.md), os [modelos](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/modelos.md) e o [AGENTS.md](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/AGENTS.md) já orientam a escolha por intenção. “Automático” significa selecionar o recurso adequado quando disponível e autorizado. Publicar, gastar, alterar dados ou enviar comunicação requer escopo próprio. Uma integração disponível na sessão não comprova assinatura gratuita ou saldo.

| Intenção reconhecida | Caminho principal | Sob demanda ou alternativa |
| --- | --- | --- |
| Planejar, revisar ou investigar defeito | Linear como fila, GitHub para código, issues externas, PR e Actions | Buscar duplicatas. GitHub Projects se substituir a fila, sem duplicá-la |
| Esclarecer API ou licença | Versão do lockfile, Context7 e documentação oficial | Conferir tipos e avisos locais quando não houver conector |
| Reproduzir e validar | Cloud Environment, terminal, testes e Browser | Video Understanding para vídeo autorizado. Codex Tasks para trabalho remoto, Goals para objetivo persistente e multiagente somente se delegado |
| Avaliar experiência | Product Design para auditoria ou ideias, Brilliant Design para protótipo | Lovable com dados fictícios e cota confirmada. Visualize para mapas. Uma ferramenta por hipótese |
| Avaliar dados e infraestrutura | Supabase e Cloudflare em leitura | Neon como alternativa de Postgres, Netlify para prévia, Vercel e Sites para cenários isolados, Render e Railway para serviços |
| Consolidar pesquisa | Markdown, Drive, Notion, ChatGPT Space ou Pages conforme fonte original | Document Control, Docs, Sheets, Slides, PDF, documentos, planilhas e apresentações segundo o destinatário |
| Preparar divulgação | Creative Production, Open Design/OpenMotion e imagens | Sound para material original autorizado. Frequências exatas de treino seguem a síntese local |
| Organizar entrevistas | Calendar, Contacts e Gmail somente no pedido correspondente | Roteiro local até autorização de contato. Não acessar serviços pessoais alheios ao projeto |
| Revisar cotas e acesso | Automações e Plugin Management | Conferir agendamentos existentes e permissões. Não instalar ou recarregar automaticamente |

**Templates de uso natural.** “Avaliar captura no celular” gera uma ficha de descoberta com hipótese, público, riscos e método. “Corrigir perda de posição” pede reprodução, versão, esperado, observado e regressão. “Preparar entrega” pede diff, evidências, privacidade, custo e reversão. Os nomes dos plugins não precisam estar no pedido.

A revisão semanal descrita no fluxo é às segundas às 9h de Brasília. Manter aviso ao atingir 70% de cota e conferir recarga automática, renovação e créditos de teste. Saldo desconhecido favorece alternativa local. Não duplicar automações. O [workflow atual](https://github.com/JonathanBenicio/entrenotas/blob/44cc178e3808a3bdcf53a45a5a49c27d9d00473b/.github/workflows/validacao.yml) ignora mudanças exclusivamente em Markdown e documentação. 🟡 Considerar verificador leve de links e tabelas caso os documentos passem a mudar com frequência.

## Parte IV — Negócio e sustentabilidade

<a id="c21"></a>

### 21 · Custos operacionais e projeções financeiras

**O ponto de mudança é o consumo por estudo.** No perfil leve, o primeiro limite teórico aparece na conta 2.001. No moderado, na 201ª. No intensivo, na 21ª. Esses números assumem uma base vazia e nenhuma margem operacional. O limite de usuários autenticados é apenas uma das restrições.

#### Premissas e tarifas

Mês de referência com uma organização, um projeto e uma instância Micro coberta pelo crédito do plano pago. Cada MAU representa uma conta ativa sincronizada. Visitantes locais só consomem a distribuição estática neste modelo. Para converter tráfego total do produto, multiplicar usuários pela fração que usa a nuvem antes de consultar a tabela. Usar **R$ 5,50 por US$ 1** como hipótese de planejamento, sem pretensão de cotação atual.

| [Supabase](https://supabase.com/pricing) | Free | Pro, a partir de US$ 25/mês | Excedente Pro usado |
| --- | --- | --- | --- |
| Banco | 500 MB | 8 GB | US$ 0,125/GB |
| Objetos | 1 GB | 100 GB | US$ 0,0213/GB |
| Saída sem cache | 5 GB | 250 GB | US$ 0,09/GB |
| Saída em cache | 5 GB separados | 250 GB separados | US$ 0,03/GB, sem uso no modelo |
| Auth | 50 mil MAU | 100 mil MAU | US$ 0,00325 por MAU adicional |
| Realtime | 2 milhões de mensagens e pico de 200 conexões | 5 milhões e pico de 500 | Sem excedente no cenário proposto |

O Free prevê pausa após uma semana de inatividade e um limite de dois projetos ativos. Prever retomada e exportação. Verificar política de [backups](https://supabase.com/docs/guides/platform/backups) e o que fica fora deles, em especial objetos do Storage. O cálculo muda de plano se qualquer franquia modelada estourar. Isso é uma decisão simulada, sem contratação ou upgrade automático.

| Uso por conta | Estudos retidos × 0,25 MB | Banco MB | Objetos MB | Saída MB/mês | Chamadas IA/mês | Trabalhos remotos/mês | Mensagens/mês |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Leve | 1 | 0,25 | 0 | 1 | 0 | 0 | 0 |
| Moderado | 4 | 1 | 5 | 10 | 5 | 0,1 | 10 |
| Intensivo | 20 | 5 | 50 | 100 | 50 | 2 | 40 |

Volumes decimais de 1.000 MB/GB. Os 0,25 MB representam uma hipótese para eventos, revisões e fração de índices por estudo, sem o original. Objetos são anexos privados opcionais. Banco e objetos medem **estoque**, saída mede **fluxo mensal**. O modelo simplifica o estoque como proporcional aos ativos. Acervos de contas inativas, versões mantidas e crescimento acumulado exigem somar seus volumes. Usar o tamanho alocado real na fatura. Assumir pico simultâneo de 0,3% das contas, arredondado para cima, nas modalidades com mensagens.

**Custos opcionais hipotéticos.** Adotar para sensibilidade 1.000 tokens de entrada a US$ 0,50/milhão e 250 de saída a US$ 2/milhão, total de US$ 0,001 por chamada. Um trabalho remoto supõe 2 minutos a US$ 0,005/minuto de processamento efetivo, total de US$ 0,01. São valores de ensaio, sem garantia de que uma instância execute Demucs nesse prazo ou preço. Não correspondem a uma cotação do Workers AI. O processamento integral no aparelho e as regras locais zeram essas duas colunas para o operador.

**Fórmulas reproduzíveis.** Com N contas e os volumes acima, D, S e E são, respectivamente, banco, objetos e saída em GB, multiplicados por N e divididos por 1.000. Definir `excesso(x) = máximo(0, x)`.

- B = 0 se todas as franquias Free comportam o uso. Caso contrário, B = 25 + 0,125 × excesso(D − 8) + 0,0213 × excesso(S − 100) + 0,09 × excesso(E − 250) + 0,00325 × excesso(N − 100.000).
- IA = N × chamadas × 0,001. CPU = N × trabalhos × 0,01. Custo total em reais = (B + IA + CPU) × 5,50.
- Estáticos em Workers Static Assets sem invocar funções. Não prever receita, upgrades de compute, GPU dedicada, serviços sempre ativos, e-mail transacional, domínio, impostos, meios de pagamento, suporte, observabilidade paga ou redundância. A simulação é um **piso condicional**, especialmente em escala. Computação e conexões podem exigir mudança anterior às franquias.

#### Dezoito cenários mensais

D, S e E em GB. B é a biblioteca em US$. IA e CPU são extras mensais em US$. O total inclui ambos. A última coluna é custo médio, não preço de venda. Arredondamento apenas na exibição.

| Perfil | MAU | D | S | E | Plano | B US$ | IA US$ | CPU US$ | Total US$ | Total R$ | R$/MAU |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Leve | 1 | 0,00025 | 0 | 0,001 | Free | 0,00 | 0 | 0 | 0,000 | 0,000 | 0,0000 |
| Leve | 10 | 0,0025 | 0 | 0,01 | Free | 0,00 | 0 | 0 | 0,000 | 0,000 | 0,0000 |
| Leve | 100 | 0,025 | 0 | 0,1 | Free | 0,00 | 0 | 0 | 0,000 | 0,000 | 0,0000 |
| Leve | 1.000 | 0,25 | 0 | 1 | Free | 0,00 | 0 | 0 | 0,000 | 0,000 | 0,0000 |
| Leve | 10.000 | 2,5 | 0 | 10 | Pro | 25,00 | 0 | 0 | 25,000 | 137,500 | 0,0138 |
| Leve | 100.000 | 25 | 0 | 100 | Pro | 27,13 | 0 | 0 | 27,125 | 149,188 | 0,0015 |
| Moderado | 1 | 0,001 | 0,005 | 0,01 | Free | 0,00 | 0,005 | 0,001 | 0,006 | 0,033 | 0,0330 |
| Moderado | 10 | 0,01 | 0,05 | 0,1 | Free | 0,00 | 0,05 | 0,01 | 0,060 | 0,330 | 0,0330 |
| Moderado | 100 | 0,1 | 0,5 | 1 | Free | 0,00 | 0,5 | 0,1 | 0,600 | 3,300 | 0,0330 |
| Moderado | 1.000 | 1 | 5 | 10 | Pro | 25,00 | 5 | 1 | 31,000 | 170,500 | 0,1705 |
| Moderado | 10.000 | 10 | 50 | 100 | Pro | 25,25 | 50 | 10 | 85,250 | 468,875 | 0,0469 |
| Moderado | 100.000 | 100 | 500 | 1.000 | Pro | 112,52 | 500 | 100 | 712,520 | 3.918,860 | 0,0392 |
| Intensivo | 1 | 0,005 | 0,05 | 0,1 | Free | 0,00 | 0,05 | 0,02 | 0,070 | 0,385 | 0,3850 |
| Intensivo | 10 | 0,05 | 0,5 | 1 | Free | 0,00 | 0,5 | 0,2 | 0,700 | 3,850 | 0,3850 |
| Intensivo | 100 | 0,5 | 5 | 10 | Pro | 25,00 | 5 | 2 | 32,000 | 176,000 | 1,7600 |
| Intensivo | 1.000 | 5 | 50 | 100 | Pro | 25,00 | 50 | 20 | 95,000 | 522,500 | 0,5225 |
| Intensivo | 10.000 | 50 | 500 | 1.000 | Pro | 106,27 | 500 | 200 | 806,270 | 4.434,485 | 0,4434 |
| Intensivo | 100.000 | 500 | 5.000 | 10.000 | Pro | 1.068,37 | 5.000 | 2.000 | 8.068,370 | 44.376,035 | 0,4438 |

#### Como interpretar

- **Leve.** Aos 2.000, D = 0,5 GB. Uma conta adicional ultrapassa a franquia do banco. Retendo mais um estudo por conta sem exclusão, o limiar cai para 1.000.
- **Moderado.** Aos 200, S = 1 GB. Sem anexos, D e E chegam juntos ao limite em 500. Para 1.000 contas, B = US$ 25 e extras = US$ 6, ou R$ 170,50 no total. Com análise exclusivamente local, a estimativa cai para R$ 137,50.
- **Intensivo.** Aos 20, S = 1 GB. Aos 100 mil, D = 500, S = 5.000 e E = 10.000 GB. Só os excedentes de saída custam US$ 877,50. IA e processamento somam US$ 7.000. Dobrar o custo unitário da IA acrescentaria US$ 5.000.
- **Distribuição.** Com uma transferência integral de 14 MB por pessoa, 10 mil primeiras visitas consumiriam aproximadamente 140 GB antes de compressão, acima da referência flexível do Pages. Medir bytes transferidos, cache e atualizações no navegador. Essa conta é separada do tráfego Supabase.
- **Incerteza.** Recalcular mensalmente com mediana e p95 por estudo. Se 1.000 pessoas usarem o produto e só 10% sincronizarem no perfil moderado, a linha de 100 MAU representa a biblioteca. O restante continua gerando tráfego estático. A cada variação de 10% no câmbio, o gasto convertido também varia 10% com os demais fatores constantes.

<a id="c22"></a>

### 22 · Monetização, Open Core e EntreNotas Pro

| Modelo | Classificação e vantagem | Condição ou risco |
| --- | --- | --- |
| Gratuito com [GitHub Sponsors](https://github.com/sponsors) e doações | 🟡 Baixa barreira de entrada | Receita irregular. Definir teto para custos recorrentes |
| Freemium | 🟡 Estudo e exportação gratuitos, cota adicional de biblioteca e suporte como valor pago | Medir custos de armazenamento cumulativo e proteger acesso aos dados na saída |
| EntreNotas Pro | 🟡 Experimentar proposta de revisão orientada, histórico avançado e espaços privados para professor | Validar retenção e disposição a pagar antes de implementar cobrança |
| Open Core | 🟠 Núcleo aberto e componentes comerciais futuros com direitos próprios | MIT permite reutilização das versões distribuídas. Delimitar suporte, licenças e contribuições |
| Licença ou assinatura escolar | 🟠 Turmas, convites, gestão e suporte | Ciclo de venda, acessibilidade, proteção de menores e custos de atendimento |
| Revenda de catálogo, gravação protegida e chaves de terceiros | 🔴 Descartar | Risco contratual e de direitos. Não compõe receita projetada |

**Exemplo de equilíbrio, sem preço aprovado.** Com ticket de R$ 19,90, provisão hipotética de 15% para taxas e tributos e R$ 2 de custo adicional por assinante, a contribuição é R$ 14,915 por mês. Para 1.000 MAU moderados, arredondar R$ 170,50 ÷ 14,915 para cima resulta em **12 assinantes**, ou 1,2%. Se reservar mais R$ 1.000 por mês para 20 horas de manutenção a R$ 50/h, serão **79**, ou 7,9%. O cálculo supõe que o perfil-base já inclui a carga média e que os R$ 2 são incrementais. Medir inadimplência, reembolso, suporte e cancelamento antes de decidir.

**Cobrança futura.** Comparar [Stripe](https://stripe.com/br/pricing) e [Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs) para cartão, Pix e recorrência disponíveis para a entidade. [Lemon Squeezy](https://docs.lemonsqueezy.com/) e [Gumroad](https://gumroad.com/pricing) são opções de venda digital. Validar disponibilidade no Brasil, moeda, repasse, impostos e taxas efetivas por ticket. Não assumir que todo Pix é recorrente ou que uma licença no navegador protege serviço pago.

Se aprovado, processar webhook assinado e idempotente no servidor, guardar direito de acesso com expiração e restringir recursos pagos no backend. Testar cancelamento, estorno, evento duplicado e período de graça. 🔴 Descartar proteção baseada só em `isPro` local. Revisar host comercial e direitos sobre conteúdo antes da primeira venda.

<a id="c23"></a>

### 23 · Crescimento, aquisição e retenção

**Hipótese de aquisição.** Uma demonstração curta de como ouvir e corrigir uma terça pode atrair estudantes sem exigir upload ou cadastro. Começar por conteúdo pedagógico original em português e uma sessão que possa ser concluída em poucos minutos.

| Experimento reversível | Métrica e denominador | Decisão possível |
| --- | --- | --- |
| Galeria guiada versus importação inicial | Primeiro exercício concluído por sessão iniciada em cada grupo | Manter a entrada que melhora a conclusão sem atrasar usuários experientes |
| Convite para salvar depois da primeira correção | Estudos recuperados em sete dias por pessoa que salvou e completou a janela | Se só houver cadastros, reduzir atrito da retomada antes de aumentar aquisição |
| Oficina com professor | Alunos que repetem o exercício na semana seguinte por alunos convidados com acesso | Entrevistar desistentes antes de investir em turmas |
| Artigos e vídeos curtos com exemplos próprios | Sessões que chegam à primeira prática por visita de origem conhecida | Priorizar temas com prática concluída, sem rastreamento invasivo |

🟡 Começar com pesquisa observacional e adesão explícita. Em amostra pequena, apresentar contagens e contexto. Ao ganhar escala, fixar janela, tamanho da amostra e regra de interrupção antes do experimento. Adiar anúncios pagos até conhecer margem e retenção. Custo de aquisição = gasto atribuível ÷ novos pagantes. Comparar o prazo de retorno à permanência observada.

<a id="c24"></a>

### 24 · Desktop, mobile, professores e escolas

| Possibilidade | Veredito e público | Prova mínima antes de investir |
| --- | --- | --- |
| PWA responsiva | 🔵 Manter para visitantes e alunos | Uso com rede interrompida, botão de parada acessível, troca de orientação e recuperação de posição |
| Mobile nativo ou Capacitor | 🟠 Para limitações persistentes de áudio ou integração do sistema | Demonstrar problema em dispositivos físicos e benefício da API nativa considerando lojas e permissões |
| Desktop com Tauri ou Electron | 🟡 Se houver demanda recorrente por áudio local ou MIDI | Comparar tamanho, WebView, drivers, assinatura, atualização, sandbox e instalação com PWA + Docker |
| Web MIDI e controladores | 🟡 Instrumentistas com teclado ou pedaleira | Testar permissão, hot-plug, atraso e alternativa por teclado convencional |
| Professor particular | 🟡 Atribuir estudo e devolver comentário por evento | Testar vínculo revogável, autorização sobre o exercício e tempo poupado por aula |
| Escolas | 🟠 Separação por organização, turmas e relatório agregado | Contrato, revisão de privacidade, exportação, acessibilidade e orçamento de suporte |
| Metas e gamificação | 🟡 Progresso individual sem exposição pública | Avaliar melhora musical após uma semana. Evitar recompensar tempo de tela ou punir pausas |

<a id="c25"></a>

### 25 · Riscos, dependências e sustentabilidade de longo prazo

Risco qualitativo anterior às mitigações. P indica probabilidade e I indica impacto, ambos em baixo, médio ou alto. Os papéis representam responsabilidades sugeridas, sem atribuição a pessoas.

| Risco | P / I | Dependência e sinal de alerta | Resposta e responsável |
| --- | --- | --- | --- |
| Captura indisponível | Alta / Alto | Navegador sem áudio ou permissão | Produto oferece arquivo e microfone e publica matriz real |
| Acorde errado ensinado como certeza | Alta / Alto | Falta de referência anotada | Música e QA calibram confiança e preservam correção |
| Perda de edição | Média / Alto | Revisão concorrente, encerramento ou queda | Engenharia implementa cópia e exportação testadas |
| Vazamento entre contas | Média / Alto | RLS incompleta ou acesso revogado ainda ativo | Segurança suspende compartilhamento e audita acessos e objetos |
| Conteúdo sem direitos | Média / Alto | Mudança de política ou licença inconclusiva | Produto bloqueia integração até revisão aplicável |
| Custo inesperado | Média / Alto | Crescimento de anexos, chamadas ou tráfego | Operação revisa a 70%, limita novos usos opcionais antes da franquia |
| Indisponibilidade | Média / Alto | Projeto pausado ou falha no provedor | Operação testa restauração e mantém sessão visitante utilizável |
| Dependência sem manutenção | Média / Médio | Modelo, runtime ou biblioteca sem correção | Engenharia isola adaptadores, fixa versões e testa substituição |
| Manutenção por uma única pessoa | Alta / Alto | Muitas plataformas, builds e segredos | Reduzir serviços permanentes e documentar recuperação, versões e papéis |
| IA imprecisa ou cara | Média / Médio | Alucinação, repetição de consulta ou mudança de tarifa | Ensino verifica regras e retorna ao modo local |

**Sustentabilidade.** Revisar dependências, licença e gasto a cada release. Ensaiar restauração de dados e objetos separadamente. Definir tolerância de perda e tempo de recuperação antes de vender disponibilidade. Manter exportação interoperável, migrações reproduzíveis e um caminho para desativar cada fornecedor sem interromper o estudo básico.

## Parte V — Tomada de decisão

<a id="c26"></a>

### 26 · Matriz de funcionalidades e tecnologias

A matriz resume as avaliações detalhadas. **E/M** significa esforço incremental e manutenção na escala P, M ou G definida no início. Em custo, “local” inclui hardware e energia do usuário, “cota” depende da franquia e “variável” cresce com demanda. Os símbolos avaliam a ação proposta.

| Ação | Estado | Parecer | E/M | Custo do operador | Benefício e dependência crítica |
| --- | --- | --- | --- | --- | --- |
| React, Vite e PWA | Existente | 🔵 Manter | P/M | Distribuição | Acesso imediato e cache compatível com a rota |
| TypeScript estrito | Parcial | 🟢 Adotar | M/P | CI | Evitar erros de contrato sem travar o legado |
| Arquivo, MIDI e análise Basic Pitch | Existente | 🔵 Manter | P/M | Local | Estudo sem conta, limitado por memória |
| Pitchy e prática monofônica | Existente | 🔵 Manter | P/P | Local | Resposta rápida em instrumento isolado |
| Aba autorizada com fila incremental | Planejado | 🟡 Experimentar | G/G | Local | Estudo ao vivo depende de permissão e latência |
| Sistema inteiro e gravação contínua | Ideia | 🟠 Adiar | G/G | Local | Benefício incerto frente a risco de privacidade |
| Eventos, relógio e correções por ID | Planejado | 🟢 Adotar | G/M | Local | Mesma interpretação em cada visualização |
| Acordes estendidos, BPM e modulação | Parcial | 🟡 Experimentar | M/M | Local | Explicação mais fina depende de validação musical |
| Instrumentos e interface acessível | Parcial | 🟢 Adotar melhorias | M/M | Local | Ensino legível por teclado, toque e texto |
| Cifras, MusicXML e Guitar Pro | Existente | 🔵 Manter | M/M | Local | Preservar alinhamento e cursor |
| Exportar MIDI e MusicXML | Ideia | 🟡 Experimentar | M/M | Local | Portabilidade após validar conversão rítmica |
| Supabase Auth, banco e RLS | Planejado | 🟢 Adotar | G/M | Cota | Retomada segura em outro aparelho |
| Storage e colaboração Realtime | Em avaliação | 🟡 Experimentar | G/G | Variável | Compartilhar com controle de revisão e revogação |
| Segundo banco espelhado | Alternativa | 🔴 Descartar | G/G | Variável | Nenhum ganho demonstrado para o custo de consistência |
| MusicBrainz e AcoustID | Opcionais locais | 🔵 Manter | P/M | Cota | Identificar referências com autorização |
| Spotify e YouTube oficiais | Em avaliação | ⚪ Investigar | M/G | A confirmar | Identificação e links dependem de termos e acesso |
| Soloist como controle pessoal | Ideia | ⚪ Investigar | M/G | Usuário | Requer atualização de binário e revisão de segurança |
| Extração e retransmissão de streaming protegido | Ideia | 🔴 Descartar | G/G | Variável | Direitos insuficientes e risco de distribuição |
| Professor por regras | Existente | 🔵 Manter | P/P | Local | Feedback disponível sem provedor |
| IA adaptativa | Parcial | 🟡 Experimentar | M/G | Local ou variável | Evidência de aprendizagem e consentimento |
| Demucs e Audiveris | Existentes locais | 🔵 Manter | M/G | Local | Casos avançados condicionados a recursos e licença |
| Workers Static Assets | Alternativa | 🟡 Experimentar | M/P | Cota | Reduzir restrições de distribuição após teste de retorno |
| Bridge e botão de implantação | Ideia | 🟡 Experimentar só diagnóstico | M/G | Conta própria | Instalação e remoção sem segredo compartilhado |
| Aplicativos nativos e escolas | Ideia | 🟠 Adiar | G/G | Variável | Exigem demanda e suporte específicos |
| Professor Pro | Hipótese | 🟡 Experimentar oferta | P/M | Pesquisa | Validar valor antes de cobrar |

<a id="c27"></a>

### 27 · Arquitetura recomendada

**Arquitetura preferida para testar.** Uma SPA distribuída como arquivos estáticos. Motor de áudio e regras no dispositivo. Dados pessoais na nuvem apenas por ação autorizada. Infraestrutura gerenciada extra só quando a necessidade aparecer.

```mermaid
flowchart TB
  H[Pages atual ou Workers em piloto] -->|Arquivos estáticos| UI
  subgraph Dispositivo
    UI[React e TypeScript] --> ENG[Motor musical]
    ENG --> WA[Web Audio e workers]
    ENG --> S[Eventos e correções em memória]
    S --> X[Exportação local]
    UI --> REF[Referências externas isoladas]
  end
  UI -->|Login opcional| AUTH[Supabase Auth]
  AUTH -->|Sessão| UI
  S -->|Salvar com revisão| DB[(Postgres com RLS)]
  DB -->|Abrir estudo| S
  DB -.-> RT[Realtime com autorização]
  RT -.->|Aviso de revisão| UI
  UI -.->|Anexo autorizado| ST[Storage privado]
  UI -.->|Pedido explícito| API[API local opcional]
  API --> LOCAL[Demucs, Audiveris ou Ollama]
  UI -.->|Prévia e confirmação| IA[IA externa opcional]
```

| Cenário de quebra | Comportamento esperado | Prova de recuperação |
| --- | --- | --- |
| Nuvem indisponível | Continuar estudo em memória e sinalizar pendências | Reconectar, comparar revisão e salvar ou exportar |
| Modelo polifônico lento | Reduzir ritmo de análise ou passar a revisão posterior | Fila limitada e reprodução responsiva |
| Servidor local ausente | Ocultar ações indisponíveis com explicação | Usar camadas leves e professor por regras |
| Nova hospedagem falha | Retomar endereço anterior e artefato conhecido | Verificar cache, callback e acesso aos dados |
| Colaboração desativada | Manter biblioteca privada do dono | Recusar leitura cruzada pela API e canais |

**Alternativas consideradas.** Uma aplicação só local minimiza gastos e perde a retomada entre aparelhos. Centralizar toda a análise num backend simplifica alguns clientes e cria despesas, retenção de gravações e dependência de rede. A opção híbrida atende à jornada com menos envio de mídia. Seu ponto fraco é a diferença de capacidade entre aparelhos. A matriz física do [capítulo 19](#c19) decide onde oferecer o modo ao vivo.

<a id="c28"></a>

### 28 · Recomendações para a versão 2

**Sequência oficial preservada.** Há uma entrega solicitada de P0 a P4. A proposta abaixo organiza a ordem de validação dentro dela. Qualquer corte de escopo exige uma decisão explícita posterior. Uma ideia deste documento não entra automaticamente no Linear.

| Marco | Resultado a demonstrar | Condição para avançar |
| --- | --- | --- |
| P0 | Contratos, CI e migração progressiva | Build estático, tipos e regressões aprovados. Após P0.4, permitir a prova isolada prevista no plano |
| P1 | Da aba própria ou arquivo ao estudo corrigido em outro aparelho | Falhas de permissão tratadas, latência medida, IDs estáveis, isolamento e conflito exercitados |
| P2 | Prática em microfone e instrumentos com posição retomável | Comparar dois dispositivos, teclado e toque. Recuperar trecho, preferências e histórico autorizados |
| P3 | Reabrir cifras, partituras e tablaturas alinhadas | Registrar avaliação de metadados e Storage sem obrigar integração comercial |
| P4 | Cancelar processamento local, orientar a prática e revogar compartilhamento | Sem processo órfão, sem dependência de IA e sem acesso remoto após revogação |

**Proposta para decidir o conteúdo da v2.** Se for necessário separar entregas no futuro, proteger primeiro a jornada privada P0–P2. Em seguida preservar a interoperabilidade de P3 e a confiabilidade de P4. Tratar compartilhamento amplo, hospedagem alternativa e modelos comerciais como decisões independentes de ativação. Uma prova de acesso negado ou de desempenho insuficiente deve permanecer registrada, sem transformar o recurso em promessa pública.

**Fluxo de entrega já discutido.** Partir de `version-2/P0` e integrar os marcos cumulativamente até `version-2/P4`, evitando branches independentes com trabalho ausente. Conferir a diferença completa contra `release/0.2.0` antes de abrir o PR final. Validar o novo PR antes de encerrar o #28. Não fazer merge automático. No corte consultado, P1–P4 e a branch de release apontavam para a mesma base de `main`. Este documento não altera esse fluxo.

**Separar ambientes.** Prévia de PR com dados fictícios, homologação da release com contas de teste controladas e produção somente após validação. Restringir redirects e credenciais por ambiente. Se faltar projeto gratuito isolado, usar ambiente local. Preparar rollback de frontend e compatibilidade de esquema antes de habilitar funcionalidades gradualmente.

<a id="c29"></a>

### 29 · Possibilidades para versões futuras

| Horizonte sem data | Pergunta | Experimento mais barato | Quando abandonar ou rever |
| --- | --- | --- | --- |
| Após estabilizar a sessão | Alunos precisam de treino lento, controle MIDI ou afinações alternativas? | Um exercício por necessidade em ambiente local | Se só aumenta configuração sem melhorar a prática |
| Após persistir correções | Exportação para editor externo evita retrabalho? | Ida e volta de MIDI e MusicXML com tempo variável | Se a perda de notação for maior que a correção manual |
| Após validar precisão | Aceleração GPU ou modelos alternativos ampliam suporte? | Comparar mesma entrada, energia, p95 e cobertura | Se o ganho depender de hardware raro ou degradar autonomia |
| Após validar custo | Anexos privados, R2 ou processamento remoto resolvem uma limitação frequente? | Medir bytes reais e fila com dados sintéticos | Se o ganho não pagar operação, suporte e risco |
| Após validar colaboração | Professores precisam de comentários, grupos e rubricas? | Oficina com revogação e conteúdo próprio | Se não economizar tempo de revisão |
| Após confirmar demanda por integração | Controle local, aplicativo desktop ou botão BYOS é necessário? | Diagnóstico sem mídia num serviço descartável | Se instalação e atualização exigirem suporte recorrente |
| Após testar proposta comercial | Faz sentido assinatura individual ou escolar? | Entrevista com preço explícito e simulação de margem | Se não houver retenção ou caminho sustentável de aquisição |

**Pergunta transversal.** O usuário consegue estudar melhor depois da mudança? Preferir uma comparação observável com a experiência atual a uma lista maior de funcionalidades. Cada hipótese deve ter responsável, prazo de reavaliação e condição de encerramento antes de virar tarefa.

<a id="c30"></a>

### 30 · Ideias descartadas, decisões pendentes e checklist

#### Encerrar estas propostas na forma apresentada

- 🔴 Usar streaming protegido como matéria-prima de análise, sincronização, gravação, redistribuição ou treinamento sem direitos específicos.
- 🔴 Incorporar chaves pessoais, segredo OAuth, chave administrativa ou token de rede em bundle, URL, log ou template público.
- 🔴 Distribuir o executável Soloist junto com um contêiner ou presumir que um servidor pessoal elimina restrições.
- 🔴 Prometer latência zero, lossless garantido, precisão total, aba universal ou hospedagem gratuita ilimitada.
- 🔴 Implantar dois bancos sincronizados sem necessidade, gravar cada amostra na nuvem ou exigir conta, IA e Docker para a primeira prática.
- 🔴 Financiar a operação com cotas temporárias, autorizar assinatura apenas pelo frontend ou tratar todas as sugestões como backlog aprovado.

#### Checklist de decisão para a próxima revisão

As caixas abertas representam perguntas de decisão. Respondê-las não exige criar tickets automaticamente.

- [ ] **Produto** — A primeira sessão e a retomada são compreensíveis sem orientação? Registrar observação e perfil.
- [ ] **Música** — Quem valida precisão, incerteza e melhoria pedagógica? Definir amostra anotada e consentida.
- [ ] **Dispositivos** — Quais combinações reais de navegador e sistema podem ser anunciadas? Anexar matriz sem dados privados.
- [ ] **Dados** — Revisão, exportação, conflito, restauração e RLS passaram com duas contas? Anexar resultados anonimizados.
- [ ] **Colaboração** — Quais papéis e conteúdos serão permitidos? Testar revogação de canais e arquivos.
- [ ] **Integrações** — Há documentação aplicável e permissão suficiente para cada finalidade? Revalidar datas, escopos e uso comercial.
- [ ] **Hospedagem** — A prova em Cloudflare resolve um limite real do Pages? Registrar custo, compatibilidade e retorno.
- [ ] **BYOS** — Instalação, pareamento, revogação e exclusão funcionam sem segredo compartilhado ou cobrança inesperada?
- [ ] **Economia** — Qual a fração de contas sincronizadas, estoque real por estudo, teto mensal e responsável pelo alerta de cota?
- [ ] **Negócio** — Há retenção e evidência de disposição a pagar suficientes para testar Pro?
- [ ] **Release** — Cada uma das 28 tarefas tem evidência ou impedimento explícito? Confirmar a base e a revisão antes de mudar o estado dos PRs.

**Limites da verificação.** Fontes técnicas, comerciais e legais estão vinculadas nos capítulos correspondentes. As páginas de preços de Cifra Club e Yousician e a de documentação do Mercado Pago restringiram a consulta automatizada. Não foram atribuídos valores a elas. Não houve nova execução dos MP3, medições em hardware físico, implantação de serviços, teste de credenciais, cobrança ou pesquisa de mercado com amostra real. Revalidar planos e políticas no momento de decidir.

**Decisão recomendada hoje.** Concentrar a versão 2 no estudo corrigível e retomável, testar a captura em material próprio e medir a biblioteca antes de ampliar arquivos ou contratar infraestrutura. Manter referência externa, BYOS e cobrança como escolhas separadas. O próximo dado de maior valor é observar uma pessoa realizar a jornada completa em dois dispositivos.

[Voltar ao resumo executivo](#resumo-executivo) · [Índice](#índice)
