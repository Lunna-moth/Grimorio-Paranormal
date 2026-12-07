# Validação — Etapa 5

## Escopo

Organização da interface do popup, separando navegação, condições, preferências e estilos por responsabilidade. IDs dos controles, chaves de armazenamento e textos funcionais foram preservados.

## Estrutura

- `popup/popup.html`: estrutura e conteúdo da interface.
- `popup/popup.js`: inicializador dos módulos.
- `popup/js/storage.js`: adaptador do armazenamento.
- `popup/js/tabs.js`: navegação entre abas.
- `popup/js/conditions.js`: leitura, persistência e escalonamento das condições.
- `popup/js/settings.js`: preferência de Modo de Debug.
- `popup/css/base.css`: estilos gerais.
- `popup/css/tabs.css`: abas.
- `popup/css/conditions.css`: lista e botão de condições.
- `popup/css/settings.css`: preferências da aba Sobre.

## Verificações automatizadas

- Sintaxe de todos os JavaScript.
- JSON do manifesto válido e caminhos de content scripts existentes.
- Todos os caminhos CSS e JS referenciados pelo HTML existem.
- IDs de condições permanecem no HTML e no módulo de condições.
- Chaves `condicoes` e `debugMode` preservadas.
- Módulos de conteúdo, motor de rolagem e automação da Defesa não foram modificados nesta etapa.

## Teste manual

1. Abrir o popup e alternar entre Condições e Sobre.
2. Marcar condições, fechar e reabrir o popup; confirmar persistência.
3. Testar escalonamentos: Fraco → Debilitado; Debilitado → Inconsciente; Frustrado → Esmorecido; Fatigado → Exausto; Exausto → Inconsciente.
4. Ativar/desativar Modo de Debug e confirmar que a preferência permanece salva e sincroniza com a página.
5. Confirmar que o botão Salvar Condições continua funcionando.

Os testes automatizados não substituem o teste manual no navegador.
