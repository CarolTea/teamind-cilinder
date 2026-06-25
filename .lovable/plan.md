## Problema

A rota `/admin` existe no React Router (`src/App.tsx`), então funciona no preview do Lovable (que tem fallback SPA nativo). No **Netlify**, porém, ao acessar `/admin` diretamente ou recarregar a página, o servidor procura um arquivo físico `admin.html`, não encontra e devolve **404** — o roteamento client-side nunca chega a rodar.

## Solução

Criar o arquivo `public/_redirects` com a regra padrão do Netlify para SPAs:

```
/*    /index.html   200
```

Esse arquivo é copiado automaticamente para o build (`dist/`) pelo Vite e instrui o Netlify a servir `index.html` para qualquer rota desconhecida, devolvendo status 200 (sem redirect visível). Aí o React Router assume e renderiza `/admin`, `/admin` após F5, e qualquer rota futura.

## Passos

1. Criar `public/_redirects` com a linha acima.
2. Publicar/fazer novo deploy no Netlify (commit + push aciona o build).
3. Testar `https://seu-dominio.netlify.app/admin` — deve carregar a tela de senha.

## Observação

No preview do Lovable nada muda (o fallback SPA já existia). O arquivo só tem efeito no Netlify e em outros hosts que respeitam o formato `_redirects`.
