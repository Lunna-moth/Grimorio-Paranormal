# Validação — Correção da automação da Defesa

## Alterações
- A busca do campo `Outros` deixou de depender do primeiro rótulo encontrado na página. Ela identifica o rótulo `Outros` mais próximo do título `Defesa` e associa o input pela proximidade visual; há um fallback geométrico restrito à região da Defesa.
- A atualização mantém o setter nativo do input, sincroniza o `_valueTracker` do React e dispara `input`/`change` com propagação.
- O campo perde o foco após a atualização para permitir que formulários que consolidam valores no blur processem a mudança.
- A lógica de cálculo dos modificadores de condição e a lógica de rolagens não foram alteradas.

## Limitação conhecida
- A identificação do input foi reforçada por estrutura e posição visual, mas a ficha é uma aplicação React e não há DOM real do site disponível no teste automatizado. A atualização do total precisa ser confirmada no navegador.

## Testes estáticos
- `node --check` em todos os arquivos JavaScript.
- JSON do manifesto válido.
- Todos os caminhos declarados no manifesto existem.
- Matriz automatizada de rolagens preservada.

## Teste manual necessário no site
1. Com Defesa base conhecida, ativar `Vulnerável`: `Outros` deve receber -2 e o total da Defesa deve diminuir 2.
2. Desativar `Vulnerável`: `Outros` deve voltar ao valor anterior e a Defesa deve retornar ao total base.
3. Repetir com `Caído` em modo corpo a corpo (-5) e depois remover a condição.
4. Confirmar que o modificador de `Outros` da Defesa não altera os campos `Outros` das perícias.
5. Digitar manualmente um valor em `Outros` da Defesa e confirmar que o modificador de condição é somado sem apagar o valor manual.

A atualização do total da Defesa depende do comportamento da ficha no navegador e precisa ser confirmada manualmente.
