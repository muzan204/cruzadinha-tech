# Cruzadinha Tech — versão completa online

Esta pasta junta o jogo Cruzadinha Tech 2.0 com:

- Login com Google via Supabase Auth
- Perfil online
- Ranking global Top 50
- Banco de dados Supabase para resultados/progresso
- PWA, modo offline e progresso local

## Antes de publicar

No Supabase, deixe o provedor Google configurado e adicione o endereço do site em **Authentication → URL Configuration → Redirect URLs**.

O login usa `window.location.origin`, então o endereço aberto pelo jogo precisa estar na lista de URLs permitidas.

## Estrutura

```text
cruzadinha-tech/
├── index.html
├── style.css
├── script.js
├── manifest.webmanifest
├── sw.js
├── img/
└── supabase/
    ├── supabase.js
    ├── auth.js
    ├── game-sync.js
    ├── ranking.js
    ├── google-auth-ui.js
    ├── ranking-ui.js
    └── cruzadinha-auth-ranking.css
```

> A chave usada no frontend é uma publishable key. Nunca coloque `service_role` ou `secret` no navegador.
