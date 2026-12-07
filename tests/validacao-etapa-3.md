# Validação — Etapa 3

## Alterações

- `attributes.js`: mapa perícia/atributo e leitura de atributos da ficha.
- `conditions.js`: penalidades por condição e mensagens dos efeitos ativos.
- `modifiers.js`: leitura de Treinamento e Outros.
- `dice.js`: geração de dados e seleção do maior/menor.
- `roll.js`: coordenação do cálculo do teste.
- `interceptor.js`: mensagens/efeitos aleatórios de condições executados fora do cálculo central.

## Regras preservadas

- Atributo efetivo positivo: rola essa quantidade de d20 e mantém o maior.
- Atributo efetivo igual ou menor que zero: rola `abs(efetivo) + 2` d20 e mantém o menor.
- Treinamento e Outros são somados depois da seleção do dado.
- Penalidades não alteram o atributo exibido na ficha.

## Testes automatizados executados

- Sintaxe de todos os arquivos JavaScript (`node --check`).
- JSON do manifesto válido.
- Todos os caminhos de scripts do manifesto existem.
- Funções públicas usadas pelo interceptor estão definidas nos módulos carregados.
- A função `calculateRoll` não chama mais `logActiveConditionNotes`.
- Matriz de 11 cenários mantida sem alterações.
- 12 testes unitários automatizados do motor passaram (`node tests/roll-engine.test.js`), incluindo os 11 casos-base e o caso de atributo efetivo igual a zero.

Os testes são estáticos; a validação final ainda depende de testar a extensão no site.
