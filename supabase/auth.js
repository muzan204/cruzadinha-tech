import { supabase } from "./supabase.js";

export const Auth = {
  async signUp({ email, password, username, displayName }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: displayName || username
        }
      }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getUser() {
    const { data, error } = await supabase.auth.getUser();
    return error ? null : data.user;
  },

  onChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },

  async getProfile() {
    const user = await this.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("profiles")
      .select("id,username,display_name,avatar_url,xp,level,best_score,best_combo,total_games,total_answers,total_correct,unlocked_achievements")
      .eq("id", user.id)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProfile({ username, display_name, avatar_url }) {
    const user = await this.getUser();
    if (!user) throw new Error("Você precisa estar logado.");

    const changes = {
      updated_at: new Date().toISOString()
    };
    if (username !== undefined) changes.username = username.trim();
    if (display_name !== undefined) changes.display_name = display_name.trim();
    if (avatar_url !== undefined) changes.avatar_url = avatar_url;

    const { data, error } = await supabase
      .from("profiles")
      .update(changes)
      .eq("id", user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
