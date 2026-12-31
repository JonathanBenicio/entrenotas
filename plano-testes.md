# Plano de testes — Importação de áudio local

**Estado** — Próxima rodada de regressão planejada. O [relatório da 7.3](ROADMAP.md) já registra cancelamento, reimportação, análise e reprodução das duas referências em Chromium com perfil Pixel 5. Os campos pendentes abaixo são da próxima rodada. A emulação não cobre a [validação física](VALIDACAO-MOVEL.md). As duas amostras privadas estão fora do repositório. O GitHub Actions executa a suíte existente sem usar esses arquivos. O planejamento não autoriza o envio de áudio para serviços externos.

## Matriz de execução futura

| Amostra | Ordem de verificação | Desktop | Celular real |
| --- | --- | --- | --- |
| MP3-A | Importar, cancelar, reimportar e concluir | Pendente | Pendente |
| MP3-B | Importar, concluir, alternar visualizações e remover | Pendente | Pendente |
| MP3-A → MP3-B | Trocar de faixa e conferir isolamento entre sessões | Pendente | Pendente |

Repetir os casos básicos em ambas as amostras. Usar cópias locais autorizadas selecionadas no dispositivo. Manter a identificação dos arquivos em registro privado. Não anexar os arquivos a issues, PRs, logs ou artefatos de CI.

## Critérios de aceite

1. **Importação** — O seletor aceita o arquivo, indica progresso e permite cancelar sem travar a interface. Uma nova tentativa inicia sem estado residual.
2. **Análise** — Registrar duração do processamento e modo utilizado, incluindo eventual fallback monofônico. Distinguir análise concluída de precisão musical. Para medir precisão seria necessária uma referência validada.
3. **Reprodução** — Verificar pausa, retomada, busca, alternância entre notas e acordes e avanço do relógio nas camadas disponíveis. Conferir rolagem e controles em tela pequena.
4. **Isolamento** — Ao trocar de faixa, conferir que notas e posição correspondem à seleção atual. Remover o estudo da sessão e confirmar que o arquivo original permanece intacto.
5. **Privacidade** — Verificar tráfego durante importação e análise. Nenhum áudio deve sair do dispositivo. Guardar apenas resultados sanitizados.
6. **Após a implementação da biblioteca** — Em ambiente autorizado, confirmar biblioteca vazia na primeira entrada e salvar apenas os eventos corrigidos, reabrir com a mesma conta e conferir isolamento entre contas. Este caso permanece bloqueado até a entrega de persistência e RLS.

## Registro de evidências

| ID da amostra | Commit e ambiente | Cenário | Duração | Resultado | Observações sem dados pessoais |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | Pendente | — |

Marcar cada cenário como aprovado, falhou, bloqueado ou pendente. A aprovação da suíte automática não altera esta matriz.
