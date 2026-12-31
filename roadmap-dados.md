# EntreNotas • Roadmap de dados

O [roadmap v2](roadmap-v2.md) define a biblioteca e suas prioridades. Na 7.3, os estudos ficam no navegador. A próxima biblioteca usará Supabase, começará vazia e dispensará migração do IndexedDB. A análise local continuará disponível sem conta. Entrar ou salvar um estudo não autoriza telemetria. As etapas abaixo tratam apenas do diagnóstico opcional. A primeira decisão é verificar se métricas locais já respondem às perguntas do projeto.

## Perguntas e métricas

| Pergunta | Evento proposto | Campos permitidos |
|---|---|---|
| A importação termina no celular? | `import_finished` | formato, classe de dispositivo, resultado, faixa de duração do processamento |
| Onde a análise falha? | `analysis_finished` | motor, faixa de memória quando disponível, código de erro enumerado, resultado |
| Quais ferramentas ajudam no estudo? | `study_tool_used` | ferramenta, instrumento, modo navegador ou local |
| É possível retomar o estudo offline? | `study_reopened` | online ou offline, resultado, versão do app |
| A análise é corrigida com frequência? | `correction_saved` | tipo de correção, origem da análise |

Começar com taxas de sucesso e cancelamento por formato e tempo de análise por faixa. Contar uma conclusão por tentativa, incluindo falhas. Relatar separadamente amostras pequenas. Correções podem representar preferências e não medem sozinhas a precisão musical.

## Etapas e critérios

1. **Diagnóstico no dispositivo.** Criar contadores agregados locais, tela para inspecionar, exportar e apagar os totais sem afetar estudos. Testar em modo avião.
2. **Consentimento e contrato de eventos.** Definir tipos, versão do esquema e lista fechada de campos. Começar com coleta externa desligada. Separar consentimento de uso, diagnóstico e sincronização de conteúdo. Permitir revogação e exclusão. Respeitar a recusa em todos os modos. Documentar base legal, operadores, retenção e transferências internacionais conforme a LGPD.
3. **Experimento com um serviço.** Escolher um provedor por vez, com ambientes separados e flag de build. Só carregar SDK após aceite. Desligar autocaptura, gravação de sessão, publicidade e captura automática de URLs. Testar custos, bloqueadores, deduplicação e falhas. Não enfileirar envios enquanto offline por padrão.
4. **Painéis e revisão.** Comparar sucesso de importação e latência antes e depois de uma versão. Propor retenção bruta de até 30 dias se o provedor suportar, com exclusão verificável. Estabelecer cotas e desligamento antes de exceder a franquia gratuita. Reavaliar se vale manter a coleta.
**Biblioteca em paralelo** — A sincronização do P0 independe das etapas de diagnóstico. Exigir ação explícita para salvar, isolamento por usuário, controle de conflitos e exclusão. Manter áudio fora da sincronização por padrão.

## Serviços e decisões

| Opção | Para quê | Verificação antes de adotar |
|---|---|---|
| [Mixpanel](https://docs.mixpanel.com/) | Funis entre importação, análise e estudo, retenção | Limites de eventos, identificação pseudônima, exclusão, região de dados |
| [Firebase Analytics](https://firebase.google.com/docs/analytics) e [Performance Monitoring](https://firebase.google.com/docs/perf-mon) | Uso da SPA e desempenho web | Integração com GA4, campos automáticos, consentimento e custos |
| [Firebase Auth](https://firebase.google.com/docs/auth), Firestore e Storage | Alternativa de conta descartada para o P0 | Regras por proprietário no Emulator Suite, App Check, custos de leituras e de armazenamento, exigência de faturamento |
| [PostHog](https://posthog.com/docs) ou [Umami](https://umami.is/docs) | Comparar análise de produto e métricas simples | Hospedagem própria, manutenção, recursos gratuitos e possibilidade de desligar captura automática |
| [Sentry](https://docs.sentry.io/platforms/javascript/) | Diagnóstico de erros no navegador | Remover contexto pessoal, URLs, corpo de requisições e rastros antes de transmitir |
| [Supabase](https://supabase.com/docs) | Escolhido para conta e biblioteca no P0 | Políticas por linha, custos, portabilidade e limites de inatividade |

## Limites e testes obrigatórios

- Nunca registrar áudio, impressão digital, nomes de arquivos, títulos, artistas, notas, cifras, partituras, links, anotações, perguntas, respostas da IA, credenciais, tokens ou texto livre. Usar dados sintéticos no ambiente de teste.
- No Pages, toda variável Vite é pública. Expor apenas identificadores próprios para cliente. Segredos administrativos ficam no servidor. Avaliar o tratamento de IP e identificadores pelo fornecedor antes de ativar qualquer envio.
- Bloquear a rede em testes e confirmar zero solicitações de telemetria antes do aceite, após recusa e após revogação. Com aceite, inspecionar o corpo enviado, rejeitar campos extras e simular provedor indisponível. A importação e a reprodução precisam continuar funcionando.
- Testar que o cache offline ignora as APIs e que apagar telemetria preserva a biblioteca. Verificar se o provedor consegue apagar dados de teste e se as regras impedem que uma conta leia outra.
