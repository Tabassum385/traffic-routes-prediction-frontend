import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, RadioTower, UserPlus } from "lucide-react";
import AppSidebar from "../components/AppSidebar";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      navigate("/map", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not create your account.");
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
          <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-[520px] rounded-lg border border-[#d9edf5] bg-white/92 p-7 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
              <RadioTower size={16} /> Traffic Maps account
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight text-[#123247]">Signup</h1>
            <p className="mt-2 text-sm leading-6 text-[#63818f]">Create a user account for route planning and saved profile settings.</p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-[#123247]">
                First name
                <input
                  value={form.first_name}
                  onChange={(event) => updateField("first_name", event.target.value)}
                  className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                  placeholder="First name"
                  required
                />
              </label>
              <label className="block text-sm font-semibold text-[#123247]">
                Last name
                <input
                  value={form.last_name}
                  onChange={(event) => updateField("last_name", event.target.value)}
                  className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                  placeholder="Last name"
                  required
                />
              </label>
            </div>

            <label className="mt-4 block text-sm font-semibold text-[#123247]">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                placeholder="you@tmaps.com"
                required
              />
            </label>

            <label className="mt-4 block text-sm font-semibold text-[#123247]">
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </label>

            {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#10b981] px-4 text-sm font-semibold text-white shadow-[0_16px_30px_-22px_rgba(16,185,129,0.9)] transition hover:bg-[#059669] disabled:opacity-70"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <UserPlus size={17} />}
              {loading ? "Creating..." : "Create account"}
            </button>

            <p className="mt-5 text-center text-sm text-[#63818f]">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[#0ea5e9] hover:text-[#0284c7]">
                Login
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
