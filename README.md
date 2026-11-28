# BK Control — Frontend

Painel web em React e TypeScript integrado à API Spring Boot do BK Control.

## Funcionalidades

- autenticação e persistência de sessão com JWT;
- dashboard por perfil de acesso;
- cadastro, edição, inativação e reativação de produtos;
- gestão de usuários para administradores;
- contagens de produtos e listas de reposição compartilhadas;
- tratamento centralizado de erros da API;
- layout responsivo e componentes reutilizáveis.

## Executar localmente

Com o backend disponível em `http://localhost:8080`:

```bash
npm install
npm run dev
```

O Vite encaminha chamadas iniciadas por `/api` para o backend. Em outros ambientes,
configure `VITE_API_BASE_URL` com a URL pública da API.

## Verificações

```bash
npm run lint
npm run build
```
