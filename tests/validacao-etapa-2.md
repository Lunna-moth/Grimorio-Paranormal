# Validação — Etapa 2

## Verificações automatizadas executadas

- `node --check` em todos os arquivos JavaScript: aprovado.
- Parse do `manifest.json`: aprovado.
- Existência de todos os scripts declarados no manifest: aprovada.
- Existência dos scripts referenciados pelo popup: aprovada.
- Ordem dos módulos `storage.js`, `state.js`, `logger.js`: aprovada.
- Chamadas de leitura/gravação do storage centralizadas nos adaptadores: aprovada.

## Verificações manuais necessárias no navegador

- [ ] Alternar Modo de Debug no popup e observar a atualização na página.
- [ ] Confirmar logs e marcações visuais com Debug ligado e desligado.
- [ ] Salvar condições e confirmar persistência após reabrir o popup.
- [ ] Confirmar painel de modificadores na aba Combate.
- [ ] Confirmar atualização da Defesa ao alterar Caído/Indefeso/Desprevenido/Vulnerável.
- [ ] Fazer uma rolagem e comparar dados, atributo, penalidades e bônus com a Etapa 1.

A validação automatizada não substitui os testes manuais no site real.
