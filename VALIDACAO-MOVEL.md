# Validação em aparelhos físicos

A [issue #1](https://github.com/JonathanBenicio/entrenotas/issues/1) acompanha esta validação. Use o build da branch em teste, servido por HTTPS. Registre a versão ou o commit. O endereço da main pode ter código diferente.

## Procedimento

1. No aparelho físico, registre modelo, RAM quando conhecida, versão do sistema e navegador. Com a aba nova, verifique a abertura, as 12 notas, as seis cordas e a reprodução do exercício.
2. Importe uma gravação com pelo menos três minutos. Cancele durante a análise, selecione o mesmo arquivo e cronometre até o player estar disponível. No conjunto de teste, Piloto Automático dura cerca de 196 s. Repita com Guarda-Chuva como comparação.
3. Alterne entre notas e acordes. Busque o meio da faixa, troque as camadas e ative a mesa. Verifique áudio, posição, resposta ao toque, tela preta, perda do estado e rolagem horizontal. Repita em modo retrato e paisagem.
4. Se possível, registre o pico de memória com o inspetor remoto do navegador. Anote o método. Quando indisponível, indique isso em vez de estimar pelo computador de teste.
5. Salve o estudo com áudio, aguarde a confirmação offline, reabra em modo avião e confira a reprodução. Volte à rede e limpe apenas o cache do aplicativo. Confirme que a biblioteca foi mantida.
6. Para testar o reconhecimento com referência, use uma gravação própria de tríades isoladas identificadas previamente. Compare o símbolo esperado e o mostrado no centro de cada evento. Registre erros e casos inconclusivos sem anexar as gravações.

| Aparelho e navegador | Build | Duração | Análise | Cancelou e reimportou? | Pico de memória | Reprodução e offline | Tríades e incidentes |
|---|---|---|---|---|---|---|---|
| Android físico | Pendente | | | | | | |
| iPhone físico | Pendente | | | | | | |

## Referência reproduzível

O exercício sintético tem 180 segundos, 36 tríades isoladas e nenhum dado dos arquivos pessoais. Cada bloco de cinco segundos contém três segundos de som e dois de silêncio. Use **Acordes** e compare o rótulo 1,5 s após o início de cada bloco. Os tempos abaixo indicam o início da série.

| Início | Qualidade | Fundamentais em ordem |
|---|---|---|
| 0 s | Maior | C, C#, D, D#, E, F, F#, G, G#, A, A#, B |
| 60 s | Menor | C, C#, D, D#, E, F, F#, G, G#, A, A#, B |
| 120 s | Diminuta | C, C#, D, D#, E, F, F#, G, G#, A, A#, B |

Para gerar o WAV de referência a partir da raiz do projeto e comparar em perfis emulados, execute os comandos abaixo com a SPA disponível na URL indicada.

```sh
node --input-type=module -e 'import {exerciseWav} from "./tests/triads.mjs"; import {writeFileSync} from "node:fs"; writeFileSync("triades.wav",exerciseWav(),{flag:"wx"})'
TRIADS=1 URL=http://localhost:5173 npm run test:audio
TRIADS=1 ENGINE=webkit URL=http://localhost:5173 npm run test:audio
```

O teste imprime as divergências e a duração da análise. Um fluxo de teste que terminou com sucesso pode incluir erros de classificação. A taxa de acerto deste exercício não se transfere automaticamente a músicas completas.
