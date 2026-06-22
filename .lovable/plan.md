# Como acessar as informações de administrador (Painel Admin)

O sistema possui um painel administrativo seguro criado na rota `/admin` da sua aplicação.

### Passo 1: Acessar a URL do Painel
Basta adicionar `/admin` ao final do link da sua aplicação.
* No ambiente de visualização atual (Preview), acesse:
  `https://id-preview--3770bf9a-b60e-4d2a-8d25-1f69b3de7361.lovable.app/admin`
* Se a aplicação for publicada, acesse:
  `[Sua-URL-Publicada]/admin`

### Passo 2: Digitar a Senha de Acesso
Para carregar os dados (visitas, respostas e leads), você precisará digitar a senha cadastrada na variável `ADMIN_DASHBOARD_PASSWORD`.

Se você não souber qual é a senha atual ou desejar alterá-la para uma nova de sua preferência:
* Posso atualizar a chave `ADMIN_DASHBOARD_PASSWORD` para você agora mesmo com um valor definido por você de forma segura.
* Ou você pode gerenciar seus segredos no menu de configurações do Lovable Cloud.

---

### Detalhes técnicos
* **Rota do Frontend:** `src/pages/Admin.tsx` mapeada em `src/App.tsx`.
* **Função de Segurança:** A função de borda (Edge Function) `admin-dashboard-stats` faz a validação da senha comparando-a com a variável de ambiente secreta `ADMIN_DASHBOARD_PASSWORD` no banco de dados do Lovable Cloud, garantindo que nenhum dado sensível vaze sem autenticação.
