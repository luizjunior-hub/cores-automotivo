# Cores Automotivas · Chiquinho Auto Peças

App web (PWA) para as oficinas atendidas pelos vendedores externos da Chiquinho Auto Peças: consulta das 273 cores prontas (360 opções de linha e embalagem), calculadora de catálise e diluição e pedido pelo WhatsApp do vendedor.

## Vendedores
- Adriano – (16) 99978-1927 – link: `https://luizjunior-hub.github.io/cores-automotivo/?v=adriano`
- Vladimir – (16) 99996-7474 – link: `https://luizjunior-hub.github.io/cores-automotivo/?v=vladimir`

Pelo link do vendedor, o app já abre com ele escolhido. Sem link, o pintor escolhe na primeira vez (dá para trocar no topo). Vendedores ficam em `VENDEDORES` no `app.js`.

## Catálise e diluição
42 tabelas (vernizes e primers) de `Catálise e Diluição-FINAL.pdf`, em `catalise.js`. O pintor digita os ml e o app mostra quanto pesar de cada componente (proporção da tabela) e o total acumulado na balança. Células do PDF fora da proporção aparecem com ⚠ e o valor proporcional ao lado.

- Busca por nome, montadora ou código da plaqueta (ex.: NH583M, com ou sem espaço).
- Filtros por linha (Poliéster, PU, Esmalte, Laca), montadora e "compra online".
- Cada opção mostra cód. loja, se tem compra online (link do site) ou se é sob encomenda.
- Pedido com vários itens enviado de uma vez pelo WhatsApp, no formato que o vendedor usa.
- Instala no celular e funciona sem internet. O pedido fica salvo só no celular.
- O círculo de cor indica apenas a família da cor (pelo nome), não o tom exato.

## Atualizar cores
Os dados vêm de `lista-cores-prontas-automotiva.pdf` e ficam em `cores.js`. Edite e envie (`git add . && git commit -m "..." && git push`).
