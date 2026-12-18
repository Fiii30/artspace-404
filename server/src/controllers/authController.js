import { supabaseAuth } from "../config/supabaseAuthClient.js";
import { supabase } from "../config/supabaseClient.js";

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi.",
      });
    }

    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    return res.json({
      success: true,
      token: data.session.access_token,
      user: data.user,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal login. Coba lagi nanti.",
    });
  }
}

export async function getMe(req, res) {
  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("name, email")
    .eq("id", req.user.id)
    .single();

  return res.json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: profile?.name ?? null,
    },
  });
}

export async function logout(req, res) {
  try {
    await supabaseAuth.auth.signOut();

    return res.status(200).json({
      success: true,
      message: "Logout berhasil.",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal logout.",
    });
  }
}
