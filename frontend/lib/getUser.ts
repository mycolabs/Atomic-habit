import { supabase } from "./supabaseClient";

export async function getUserServer() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

