import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch {
      setError("Email atau password salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center px-5 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm border border-neutral-300 bg-[#f4f2ee] p-6 md:p-8"
      >
        <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
          Admin
        </p>

        <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight">
          Sign in
        </h1>

        <div className="mt-6 grid gap-4">
          <label className="grid gap-1.5">
            <span className="text-[11px] uppercase tracking-widest text-neutral-500">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="text-[11px] uppercase tracking-widest text-neutral-500">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 min-h-[52px] w-full bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] disabled:opacity-50 md:hover:bg-[#ff3b00]"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </main>
  );
}
