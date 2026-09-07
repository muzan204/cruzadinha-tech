# Integração da nova tela

No `<head>` do `index.html`:

```html
<link rel="stylesheet" href="./supabase/cruzadinha-auth-ranking.css">
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

Adicione uma tela de login:

```html
<section id="auth-screen" class="auth-screen">
  <div class="auth-card">
    <div class="auth-logo">⚡</div>
    <h1>Cruzadinha Tech</h1>
    <p>Entre para salvar seu progresso e disputar o ranking global.</p>

    <button id="google-login" class="google-login">
      <span class="google-icon">G</span>
      Continuar com Google
    </button>
  </div>
</section>
```

No jogo, coloque um painel de perfil:

```html
<section class="profile-panel">
  <img id="profile-avatar" class="profile-avatar" alt="">
  <div>
    <h2 id="profile-name" class="profile-name">Jogador</h2>
    <div id="profile-username" class="profile-meta">@player</div>
  </div>
  <div class="profile-xp">
    <strong id="profile-level">Nível 1</strong>
    <span id="profile-xp">0 XP</span>
  </div>
</section>
```

Ranking:

```html
<section class="ranking-section">
  <div class="ranking-title">
    <h2>🏆 Ranking Global</h2>
    <span>Top 50</span>
  </div>
  <div id="ranking-list" class="ranking-list"></div>
</section>
```

No `script.js`:

```js
import { setupGoogleAuthButton, getCurrentPlayer } from "./supabase/google-auth-ui.js";
import { loadRanking } from "./supabase/ranking-ui.js";

const authScreen = document.querySelector("#auth-screen");
const googleButton = document.querySelector("#google-login");
const rankingList = document.querySelector("#ranking-list");

setupGoogleAuthButton(googleButton);

async function bootOnline() {
  try {
    const player = await getCurrentPlayer();

    if (!player) {
      authScreen.hidden = false;
      return;
    }

    authScreen.hidden = true;

    document.querySelector("#profile-name").textContent =
      player.profile.display_name;

    document.querySelector("#profile-username").textContent =
      "@" + player.profile.username;

    document.querySelector("#profile-level").textContent =
      "Nível " + player.profile.level;

    document.querySelector("#profile-xp").textContent =
      player.profile.xp.toLocaleString("pt-BR") + " XP";

    const avatar = document.querySelector("#profile-avatar");
    avatar.src = player.profile.avatar_url ||
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="100%" height="100%" rx="32" fill="#161c31"/><text x="50%" y="55%" text-anchor="middle" fill="#00e5ff" font-size="28">⚡</text></svg>`);

    await loadRanking(rankingList, player.user.id);
  } catch (error) {
    console.error("Erro ao carregar perfil:", error);
  }
}

bootOnline();
```

Importante: o Google precisa estar habilitado no provedor de autenticação do Supabase e o OAuth Client do Google precisa ter as origens/redirect URI configuradas. O Supabase documenta esse fluxo oficialmente.
