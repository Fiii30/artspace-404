import { supabase } from "../config/supabaseClient.js";

export async function getCategories(req, res) {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.json({ success: true, data });
}
