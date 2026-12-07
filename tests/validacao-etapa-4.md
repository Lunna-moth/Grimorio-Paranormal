# Validação — Etapa 4

## Escopo

Separação da automação de interface em módulos de DOM, painel de modificadores, filtro de perícias, utilitários de página e coordenador. As funções públicas `window.CRIS.*` foram preservadas.

## Verificações automatizadas

- `node --check` em todos os arquivos JavaScript.
- JSON do manifesto válido e todos os caminhos declarados existentes.
- Ordem de dependências: `dom-utils.js`, interfaces e, por último, `automation.js`.
- As funções consumidas pelo coordenador e interceptor estão declaradas nos módulos carregados.
- Testes unitários do motor de rolagem continuam passando.
- Os arquivos `defense.js`, `roll.js`, `attributes.js`, `conditions.js`, `modifiers.js` e `dice.js` não foram modificados nesta etapa.

## Teste manual no site

1. Abrir a ficha e confirmar que o filtro de perícias aparece e alterna entre todas/treinadas.
2. Abrir a aba Combate com debug ativo e confirmar que o painel de modificadores aparece.
3. Ocultar e reexibir o painel; recarregar a página e confirmar que a preferência permanece salva.
4. Alterar dados bônus e valor bônus e realizar uma rolagem.
5. Confirmar que a automação da Defesa continua atualizando `Outros` e o total ao ativar/remover Vulnerável e Caído.
6. Confirmar que o botão auxiliar de debug continua condicionado ao Modo de Debug.

Os testes automatizados não substituem a validação no site real.
