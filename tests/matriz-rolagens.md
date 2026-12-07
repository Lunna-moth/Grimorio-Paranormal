# Matriz de regressão — rolagens C.R.I.S.

Registre o resultado observado na ficha e no painel de debug. Use valores de atributo e bônus conhecidos para facilitar a conferência.

| # | Condição | Atributo | Treinamento | Outros | Verificação |
|---:|---|---|---|---|---|
| 1 | Nenhuma | Positivo | 0 | 0 | Maior d20 |
| 2 | Nenhuma | Positivo | Sim | 0 | Maior d20 + treinamento |
| 3 | Nenhuma | Positivo | 0 | Sim | Maior d20 + Outros |
| 4 | Nenhuma | Positivo | Sim | Sim | Maior d20 + ambos |
| 5 | Condição aplicável | Positivo | 0 | 0 | Penalidade altera dados, não atributo da ficha |
| 6 | Condição aplicável | Positivo | Sim | 0 | Penalidade + treinamento |
| 7 | Condição aplicável | Positivo | Sim | Sim | Penalidade + ambos |
| 8 | Condição aplicável | Negativo | 0 | 0 | Rola `abs(efetivo) + 2`, mantém menor |
| 9 | Condição aplicável | Negativo | Sim | 0 | Mantém menor + treinamento |
| 10 | Condição aplicável | Negativo | 0 | Sim | Mantém menor + Outros |
| 11 | Condição aplicável | Negativo | Sim | Sim | Mantém menor + ambos |

Regra de referência acordada: atributo efetivo maior que zero rola essa quantidade de d20 e mantém o maior; atributo efetivo igual ou menor que zero rola `abs(efetivo) + 2` d20 e mantém o menor. Treinamento e Outros são somados depois da seleção do dado.
