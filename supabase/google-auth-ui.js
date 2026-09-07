import { supabase } from "./supabase.js";

export async function loginWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin
    }
  });

  if (error) throw error;
}

export async function getCurrentPlayer() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,xp,level,best_score,best_combo,total_games,total_correct,total_answers")
    .eq("id", user.id)
    .single();

  if (error) throw error;
  return { user, profile };
}

export function setupGoogleAuthButton(button) {
  if (!button) return;
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.classList.add("loading");
    try {
      await loginWithGoogle();
    } catch (error) {
      button.disabled = false;
      button.classList.remove("loading");
      alert("Não foi possível entrar com Google: " + error.message);
    }
  });
}
