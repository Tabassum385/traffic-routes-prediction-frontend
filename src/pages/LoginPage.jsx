import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, LockKeyhole, RadioTower } from "lucide-react";
import AppSidebar from "../components/AppSidebar";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form);
      navigate(location.state?.from || (user.role === "admin" ? "/admin" : "/map"), { replace: true });
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not login with those credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <AppSidebar active="" />
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-5">
          <div className="admin-glow" aria-hidden="true" />
          <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-[460px] rounded-lg border border-[#d9edf5] bg-white/92 p-7 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
              <RadioTower size={16} /> Secure access
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight text-[#123247]">Login</h1>
            <p className="mt-2 text-sm leading-6 text-[#63818f]">Access your Traffic Maps workspace.</p>

            <label className="mt-7 block text-sm font-semibold text-[#123247]">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                placeholder="admin@tmaps.com"
                required
              />
            </label>

            <label className="mt-4 block text-sm font-semibold text-[#123247]">
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                placeholder="Enter password"
                required
              />
            </label>

            {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0ea5e9] px-4 text-sm font-semibold text-white shadow-[0_16px_30px_-22px_rgba(14,165,233,0.9)] transition hover:bg-[#0284c7] disabled:opacity-70"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <LockKeyhole size={17} />}
              {loading ? "Signing in..." : "Login"}
            </button>

            <p className="mt-5 text-center text-sm text-[#63818f]">
              New here?{" "}
              <Link to="/signup" className="font-semibold text-[#10b981] hover:text-[#059669]">
                Create account
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
