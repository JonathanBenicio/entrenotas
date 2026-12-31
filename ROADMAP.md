# EntreNotas • Roadmap para GitHub Pages

**Objetivo** — Abrir uma gravação no celular, importar uma cifra ou partitura, corrigir o que o detector errou e retomar o estudo no dia seguinte. Manter o custo recorrente de infraestrutura em **R$ 0** com o repositório público, o endereço gratuito do Pages e processamento local.

**Próxima entrega recomendada** — Estabilizar a versão polifônica e salvar a análise no dispositivo. Depois, permitir que uma cifra informada pelo músico complemente a análise automática. As versões abaixo indicam ordem proposta, sem datas prometidas.

## Ponto de partida

- A [versão pública](https://jonathanbenicio.github.io/entrenotas/) usa React e Vite em `main/docs`. O build em `89f38c6` ocupa cerca de 734 kB.
- A [branch polifônica](https://github.com/JonathanBenicio/entrenotas/tree/feature/analise-polifonica) em `9647c68` ocupa cerca de 4,7 MB em `docs`. Inclui Basic Pitch, tríades estimadas e três camadas de áudio aproximadas. O modelo carrega ao importar áudio. A biblioteca atual perde os estudos ao recarregar.
- Em um MP3 de 166 segundos houve detecção de notas em cerca de 160 segundos. Essa medida de cobertura não indica acerto das notas nem dos acordes. Para medir precisão, usar exercícios próprios com notas e tempos conhecidos.

## Sequência de entregas

| Prioridade | Versão proposta | Entrega para o músico | Como validar antes de avançar |
|---|---|---|---|
| P0 | 2.0 • Polifonia estável | Importar, cancelar, alternar entre notas e acordes e ouvir camadas | Testar uma gravação de 3 min em Android e iPhone reais. Registrar tempo, falhas e consumo de memória quando disponível. Cancelar e importar de novo sem travar. Comparar tríades detectadas com uma referência conhecida e registrar erros. |
| P0 | 2.1 • Biblioteca local | Salvar análise, marcações e posição do player. Áudio opcional. Exportar e restaurar o estudo | Fechar a aba e reabrir sem repetir a análise. Testar falta de espaço, exclusão, restauração e associação manual do áudio. |
| P1 | 2.2 • Cifras | Colar texto, importar TXT ou ChordPro, editar acordes, transpor e simular capotraste | Conferir acordes com baixo invertido, sétimas e sustenidos. Transpor e desfazer sem perder o original. Exibir forma tocada e som resultante. |
| P1 | 2.3 • Sincronização manual | Tocar em cada acorde no momento certo, ajustar marcações, repetir trecho A–B e reduzir velocidade | Sincronizar oito compassos, corrigir um ponto, buscar no áudio e reabrir. Manter alinhamento do instrumento e da cifra a 0,75× e 1×. |
| P1 | 3.0 • Partituras | Abrir MusicXML e MXL, escolher parte, ampliar e seguir compassos com o cursor | Validar pausas, durações, acidentes, mudanças de andamento e repetições em exemplos autorizados. Permitir corrigir o alinhamento com a gravação. |
| P2 | 3.1 • Tablaturas | Experimentar Guitar Pro com alphaTab. Preservar afinação, cordas e casas registradas no arquivo | Testar GP3, GP4 e GP5 separadamente. Anunciar somente formatos validados. Confirmar licenças dos recursos distribuídos. |
| P2 | 3.2 • Alinhamento assistido | Sugerir marcações entre o áudio e a referência do usuário, com alinhamento temporal dinâmico (DTW) em um worker | Comparar com marcações manuais, medir desvio em milissegundos e permitir aceitar ou desfazer sugestões sem sobrescrever edições. |
| P2 | 3.3 • Estudo offline | Instalar a SPA e abrir estudos salvos sem rede | Após o primeiro carregamento, testar modo avião, atualização do modelo e limpeza de cache sem apagar estudos. |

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
- **Adiar** — Demucs em servidor, reconhecimento comercial por assinatura, armazenamento remoto, professor por API paga e sincronização de contas. Reavaliar quando houver necessidade comprovada e orçamento definido.
