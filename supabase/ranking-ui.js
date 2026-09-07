import { supabase } from "./supabase.js";

export async function loadRanking(listElement, currentUserId = null) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,xp,level,best_score,best_combo,total_games")
    .order("best_score", { ascending: false })
    .order("xp", { ascending: false })
    .limit(50);

  if (error) throw error;

  listElement.innerHTML = "";

  data.forEach((player, index) => {
    const row = document.createElement("article");
    row.className = "ranking-row" + (player.id === currentUserId ? " is-me" : "");

    const avatar = player.avatar_url
      ? `<img src="${player.avatar_url}" alt="" class="ranking-avatar">`
      : `<div class="ranking-avatar ranking-avatar-fallback">${(player.display_name || "J").slice(0,1).toUpperCase()}</div>`;

    row.innerHTML = `
      <div class="ranking-position">${index + 1}</div>
      ${avatar}
      <div class="ranking-player">
        <strong>${escapeHtml(player.display_name || player.username)}</strong>
        <span>@${escapeHtml(player.username)}</span>
      </div>
      <div class="ranking-stats">
        <b>${player.best_score.toLocaleString("pt-BR")}</b>
        <span>pontos</span>
      </div>
      <div class="ranking-level">Nível ${player.level}</div>
    `;

    listElement.appendChild(row);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}
