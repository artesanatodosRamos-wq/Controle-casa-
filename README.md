# Controle Casa

App/PWA separado para organizar contas e despesas domésticas.

## Arquivos
- `index.html` — aplicativo
- `manifest.json` — configuração PWA
- `sw.js` — cache/offline básico
- `icon-192.png` — ícone
- `icon-512.png` — ícone
- `icon-512-maskable.png` — ícone instalável

## Como colocar no GitHub
1. Crie um repositório NOVO no GitHub, por exemplo `Controle-Casa`.
2. Não precisa misturar com o repositório `Controle-Costura`.
3. Envie todos estes arquivos para a raiz do novo repositório.
4. Ative GitHub Pages em Settings → Pages → Deploy from branch → `main` → `/root`.
5. Abra o endereço do GitHub Pages no celular e use a opção de instalar/adicionar à tela inicial.

## V1
- seleção e navegação por mês;
- contas de exemplo;
- total, pago, a pagar e atrasado;
- cadastro de despesas;
- vencimento e data de pagamento;
- modo escuro;
- dados salvos no navegador;
- layout mobile-first.

## Funciona sem internet
- O React fica na pasta `vendor/` e o app já vem compilado em `app.js` (o código-fonte está em `app.jsx`).
- O `sw.js` guarda o app no aparelho: com internet ele atualiza, sem internet usa a cópia guardada.
- Para isso funcionar, o app precisa ser aberto uma vez com internet depois de cada atualização.
