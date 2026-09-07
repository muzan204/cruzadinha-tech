import { supabase } from "./supabase.js";

export async function getGlobalRanking(limit = 50) {
  const { data, error } = await supabase
    .from("profiles")
    .select("username,display_name,avatar_url,xp,level,best_score,best_combo,total_games")
    .order("best_score", { ascending: false })
    .order("xp", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}
