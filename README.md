# Mural de tinta

Tema para a aba Code do app Claude Desktop: um mural de *action painting* que se pinta sozinho atrás da conversa — pinceladas jogadas, respingos e gotas escorrendo, em preto, vermelho, amarelo, azul e ocre. Lona crua no modo claro, lona preta no modo escuro, com a faixa do meio mais calma para ler o chat.

Não adiciona nada ao contexto do Claude: custo de ~0 tokens.

## Instalar

No terminal, dentro de uma sessão do Claude Code:

```
/plugin install mural-de-tinta --marketplace Dagmoores/mural-de-tinta
```

Pelo shell:

```
claude plugin install mural-de-tinta --marketplace Dagmoores/mural-de-tinta
```

No app desktop: clique no **+** ao lado da caixa de mensagem, depois **Plugins**, **Add marketplace** com `Dagmoores/mural-de-tinta`, e então **Add plugin**.

## Variante: só a barra lateral

`mural-de-tinta-lateral` usa as mesmas tintas, mas pinta só uma faixa de lona com pinceladas, respingos e sombras duras atrás da barra lateral esquerda. Não muda as cores do app nem o estilo das mensagens, e o chat fica com o fundo padrão.

```
claude plugin install mural-de-tinta-lateral --marketplace Dagmoores/mural-de-tinta
```

Use uma das duas versões por vez: desative a `mural-de-tinta` antes de ativar esta.

Limite: o app não deixa um tema mudar cores só na lateral. As cores valem para o app inteiro, então esta variante não muda o destaque do item ativo, o hover nem o texto da lateral. A tinta aparece através do painel translúcido da lateral.
