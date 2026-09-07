import { supabase } from "./supabase.js";

export async function saveGameResult({
  mode = "classic",
  score = 0,
  xpEarned = 0,
  correctAnswers = 0,
  totalAnswers = 0,
  bestCombo = 0,
  won = false,
  daily = false
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { saved: false, reason: "not_authenticated" };

  const { error } = await supabase.from("game_results").insert({
    user_id: user.id,
    mode,
    score,
    xp_earned: xpEarned,
    correct_answers: correctAnswers,
    total_answers: totalAnswers,
    best_combo: bestCombo,
    won,
    daily
  });
  if (error) throw error;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("xp,level,best_score,best_combo,total_games,total_answers,total_correct")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;

  const newXp = profile.xp + xpEarned;
  const newLevel = Math.floor(newXp / 100) + 1;

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({
      xp: newXp,
      level: newLevel,
      best_score: Math.max(profile.best_score, score),
      best_combo: Math.max(profile.best_combo, bestCombo),
      total_games: profile.total_games + 1,
      total_answers: profile.total_answers + totalAnswers,
      total_correct: profile.total_correct + correctAnswers,
      updated_at: new Date().toISOString()
    })
    .eq("id", user.id)
    .select()
    .single();

  if (updateError) throw updateError;
  return { saved: true, profile: updated };
}

export async function loadProgress() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("player_progress")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data;
}

export async function saveProgress(progress) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("player_progress")
    .update({
      completed_questions: progress.completed_questions ?? [],
      last_question: progress.last_question ?? null,
      current_mode: progress.current_mode ?? "classic",
      updated_at: new Date().toISOString()
    })
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
