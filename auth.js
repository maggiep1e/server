import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // IMPORTANT
);

export async function getUser(req) {

  const auth = req.headers.authorization;

  if (!auth) return null;

  const token = auth.replace("Bearer ", "");

  const { data, error } = await supabase.auth.getUser(token);

  if (error) return null;

  return data.user;
}