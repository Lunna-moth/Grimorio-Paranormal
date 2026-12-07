# Validação — Etapa 6

## Escopo
Revisão geral da extensão após as etapas 1–5 e atualização visual do popup para aproximá-lo da identidade visual do C.R.I.S.

## Identidade visual
- Fundo quase preto e superfícies em cinza-escuro.
- Roxo como cor principal de seleção e ação, seguindo os destaques e botões da ficha.
- Tipografia clara, textos auxiliares em cinza e bordas discretas.
- Cabeçalho C.R.I.S. e abas compactas.
- Condições em linhas/cartões escuros com destaque lateral roxo.
- Estados de foco visíveis para navegação por teclado.

O visual foi baseado em referências públicas da interface do site. É uma adaptação para o espaço compacto do popup, não uma reprodução pixel a pixel.

## Revisão técnica
- Manifesto Manifest V3 parseado e versão atualizada para 1.6.0.
- Todos os arquivos JS/CSS referenciados no manifesto e no HTML existem.
- Todos os JavaScript passam em `node --check`.
- IDs das 37 condições preservados e presentes nos módulos de interface.
- Chaves de armazenamento `condicoes`, `debugMode` e `testModVisible` preservadas.
- Módulos de conteúdo e automação da Defesa mantidos sem alterações nesta etapa.
- Limitação conhecida: o script MAIN não reescreve o tráfego WebSocket binário/Protobuf. A extensão pode ajustar a apresentação local e alguns payloads textuais, mas não garante persistência do resultado calculado no servidor.

## Testes automatizados
- 12 cenários do motor de rolagem aprovados.
- Sintaxe de todos os arquivos JavaScript.
- Caminhos do manifesto e recursos do popup.
- Integridade dos IDs das condições e chaves de armazenamento.
- Ausência de referências a arquivos legados removidos.

## Testes manuais finais
1. Instalar a pasta da etapa 6 em paralelo à versão anterior.
2. Abrir o popup e verificar rolagem vertical, abas e contraste.
3. Marcar/desmarcar condições, fechar e reabrir o popup.
4. Confirmar escalonamentos de condições.
5. Alternar Modo Debug.
6. Na ficha, testar rolagens com atributo positivo, zero e negativo.
7. Testar Treinamento e Outros.
8. Testar Defesa com Caído (CaC/distância), Vulnerável, Desprevenido e Indefeso.
9. Confirmar filtro de perícias e painel de modificadores.

A validação automatizada não substitui o teste no navegador e na ficha autenticada.


## Ajuste visual 1.6.1 — Modificador de Testes

- [x] Painel e botão de exibição usam a identidade visual escura/roxa.
- [x] Estilos separados da lógica em `styles/test-modifier.css`.
- [x] IDs dos controles e callbacks preservados.
- [x] Limites de dados bônus (-2 a +2) preservados.
- [x] Nenhuma regra de rolagem ou defesa alterada.
