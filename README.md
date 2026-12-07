# C.R.I.S. Automation — reorganização gradual

## Etapa 1 — organização física, sem refatorar a lógica

Esta versão apenas move os arquivos para pastas por contexto e atualiza os caminhos no `manifest.json`. A ordem dos content scripts foi preservada. O código interno dos scripts foi mantido como recebido.

### Estrutura

- `manifest.json` — configuração da extensão.
- `scripts/main-world/inject.js` — script executado no contexto MAIN.
- `scripts/content/` — scripts executados no isolated world, na ordem definida no manifest.
- `popup/` — interface e lógica do popup.
- `styles/debug.css` — estilos auxiliares de debug recebidos; não foi adicionado ao manifest porque a versão-base não o carregava.
- `tools/scanner.js` — ferramenta auxiliar de inspeção do DOM; não é carregada automaticamente.
- `tests/` — matriz de testes manuais da rolagem.

## Instalação para teste

1. Faça uma cópia da pasta atual da extensão, sem apagar a versão antiga.
2. Extraia esta pasta em um local separado.
3. Abra `chrome://extensions` (ou a página equivalente do navegador baseado em Chromium).
4. Ative o modo do desenvolvedor e use **Carregar sem compactação** apontando para esta pasta.
5. Teste popup, condições, filtros de perícias, modificadores de teste, defesa e rolagens.
6. Se algo falhar, desative esta cópia e reative a versão anterior.

## Observações importantes

- Não houve mudança intencional nas regras de rolagem nesta etapa.
- `inject.js` continua no mundo MAIN; os demais scripts continuam no isolated world.
- A ponte `window.postMessage` e a interceptação de Firestore foram preservadas sem alterações. Isso não comprova que o valor calculado seja persistido pelo servidor; o código atual reconhece que o tráfego WebSocket binário/Protobuf não é reescrito.
- `styles/debug.css` e `tools/scanner.js` permanecem fora do carregamento automático, como na base recebida.
- A próxima etapa deve extrair estado, armazenamento e logging sem alterar a lógica de rolagem.


## Etapa 2 — estado, armazenamento e logging

Nesta etapa, as responsabilidades transversais foram separadas sem alterar a lógica das rolagens:

- `scripts/core/storage.js`: adaptador de leitura, gravação e observação do `chrome.storage.local` no contexto dos content scripts.
- `scripts/core/state.js`: inicializa e sincroniza `CRIS.state.debugMode`.
- `scripts/core/logger.js`: concentra `CRIS.log` e `CRIS.drawBox`.
- `popup/storage.js`: adaptador equivalente para o popup, que executa em um contexto separado.

O antigo `scripts/content/conditions.js` foi removido do carregamento: apesar do nome, ele continha o estado de debug e as ferramentas de logging, não as regras das condições de jogo. As regras de penalidade continuam em `scripts/content/logic.js`.

As chamadas de armazenamento usadas por `interceptor.js`, `automation.js`, `defense.js` e `popup.js` agora passam pelos adaptadores. Os nomes e formatos dos dados persistidos (`condicoes`, `debugMode` e `testModVisible`) foram mantidos.

### Ordem de carregamento

Os content scripts agora carregam `storage.js`, `state.js` e `logger.js` antes dos scripts que os utilizam. O popup carrega `storage.js` antes de `popup.js`.

### Testes desta etapa

1. Ativar/desativar Modo de Debug no popup e confirmar que a mudança é refletida na página sem recarregar.
2. Confirmar que os logs e as marcações visuais aparecem apenas com debug ativo.
3. Marcar condições, salvar, fechar e reabrir o popup; confirmar que permanecem salvas.
4. Abrir a aba Combate e confirmar que o painel de modificadores continua aparecendo/ocultando conforme o estado salvo.
5. Alterar a condição Caído e confirmar que o alternador de Defesa continua reagindo.
6. Fazer uma rolagem e confirmar que o cálculo e os bônus continuam iguais aos da Etapa 1.

Não foram alteradas as regras de dados, a leitura dos atributos, os cálculos de penalidade nem a interceptação visual da rolagem.


## Etapa 3 — separação do sistema de rolagens

O antigo `scripts/content/logic.js` foi dividido em `attributes.js`, `conditions.js`, `modifiers.js`, `dice.js` e `roll.js`. A ordem de carregamento no manifesto respeita as dependências. As mensagens de efeitos aleatórios de condições agora são disparadas pelo interceptor, fora de `calculateRoll`, sem mudar a regra de cálculo. Consulte `tests/validacao-etapa-3.md`.


## Etapa 4 — separação da automação de interface

O antigo `automation.js` concentrava descoberta de elementos da ficha, utilitários DOM, painel de modificadores, filtro de perícias, botão de debug, remoção de anúncios e sincronização periódica. Essas responsabilidades foram separadas em módulos, mantendo as funções públicas `window.CRIS.*` e o comportamento existente:

- `dom-utils.js`: interação com inputs/elementos React e localização de regiões da ficha.
- `test-modifier-ui.js`: estado e interface dos modificadores de teste, incluindo persistência de visibilidade.
- `skills-filter.js`: estado e interface do filtro de perícias treinadas.
- `page-ui.js`: botão auxiliar de debug e tratamento visual de anúncios.
- `automation.js`: somente coordena a atualização periódica das interfaces.

A ordem do manifesto carrega os utilitários antes das interfaces e o coordenador por último. Não foram alteradas as regras de rolagem, as condições, a automação da Defesa ou a ponte MAIN/isolated.

## Etapa 5 — organização do popup e dos estilos

A interface do popup foi dividida por responsabilidade, preservando os IDs dos controles e as chaves de armazenamento existentes:

- `popup/popup.html`: estrutura e conteúdo.
- `popup/js/storage.js`: adaptador de armazenamento.
- `popup/js/tabs.js`: navegação entre abas.
- `popup/js/conditions.js`: estado, persistência e escalonamento das condições.
- `popup/js/settings.js`: preferência do Modo de Debug.
- `popup/popup.js`: inicializador dos módulos.
- `popup/css/`: estilos base, abas, condições e preferências.

Não foram alterados os scripts de conteúdo, as regras de rolagem ou a automação da Defesa. Consulte `tests/validacao-etapa-5.md` para os testes.


## Etapa 6 — revisão geral e identidade visual

O popup recebeu uma atualização visual inspirada na interface do C.R.I.S.: fundo preto, superfícies cinza-escuras, tipografia clara, roxo nos estados ativos e botões, abas compactas e cartões discretos para as condições. O cabeçalho identifica a extensão como C.R.I.S. Automação de Ficha.

A revisão técnica final preservou os IDs e as chaves de armazenamento, verificou os caminhos do manifesto e do popup, executou a validação de sintaxe dos scripts e repetiu a matriz automatizada do motor de rolagem. A versão da extensão foi atualizada para 1.6.0.

Limitação conhecida mantida de propósito: o script MAIN não reescreve o tráfego WebSocket binário/Protobuf. A extensão pode ajustar a apresentação local e alguns payloads textuais, mas não promete que a rolagem calculada seja persistida no servidor.

Consulte `tests/validacao-etapa-6.md` para os resultados e a lista de testes manuais finais.


## Ajuste visual 1.6.1

- O painel do Modificador de Testes agora utiliza a paleta escura e os detalhes roxos da interface C.R.I.S.
- Os estilos foram movidos para `styles/test-modifier.css`; a lógica e os limites dos controles foram preservados.
