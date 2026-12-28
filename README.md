# ecsys-site

Site institucional da ecSys (ecsys.com.br). Uma página estática, sem etapa de build, publicada pelo GitHub Pages como o `ecoarplay-site`.

- `index.html`: a página inteira, com textos, estilo e o script do formulário.
- `CNAME`: o domínio usado pelo GitHub Pages.
- **Formulário:** envia para a mesma API do EcoarPlay (`/api/contato/`), com `[ecSys]` na frente da empresa, que aparece no assunto do e-mail. Só envia quando a página está em ecsys.com.br; em qualquer outro endereço é uma simulação.
- **Destino do e-mail:** é definido no servidor da API, não nesta página.
