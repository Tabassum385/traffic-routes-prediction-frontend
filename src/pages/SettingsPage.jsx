import { useRef, useState } from "react";
import { Camera, LockKeyhole, RadioTower, Save, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import { useAuth } from "../context/AuthContext";

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
    password: "",
    photo_url: user?.photo_url || "",
  });

  const updateField = (field, value) => {
    setSaved(false);
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateField("photo_url", reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
        password: profile.password || null,
        photo_url: profile.photo_url,
      });
      setProfile((current) => ({ ...current, password: "" }));
      setSaved(true);
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <AppSidebar active="settings" />

        <div className="relative flex-1 overflow-hidden">
          <div className="admin-glow" aria-hidden="true" />
          <div className="relative z-10 h-full overflow-y-auto px-5 py-6 sm:px-8 lg:px-12">
            <header className="flex flex-col gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
                <RadioTower size={16} /> Account preferences
              </p>
              <h1 className="text-4xl font-semibold leading-tight text-[#123247] md:text-5xl">Settings</h1>
              <p className="max-w-2xl text-sm leading-6 text-[#63818f]">
                Manage your Traffic Maps profile and account details.
              </p>
            </header>

            {!user ? (
              <section className="mt-6 max-w-2xl rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                <h2 className="text-2xl font-semibold text-[#123247]">Profile unavailable</h2>
                <p className="mt-2 text-sm leading-6 text-[#63818f]">Login or create an account to edit your profile settings.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/login" className="rounded-lg bg-[#0ea5e9] px-5 py-3 text-sm font-semibold text-white">
                    Login
                  </Link>
                  <Link to="/signup" className="rounded-lg border border-[#cde7ef] bg-white px-5 py-3 text-sm font-semibold text-[#0f3f58]">
                    Signup
                  </Link>
                </div>
              </section>
            ) : (
              <form onSubmit={handleSave} className="mt-6 grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
                <section className="rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                  <p className="text-sm font-medium text-[#63818f]">Profile photo</p>
                  <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Your account</h2>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative mx-auto mt-7 grid h-36 w-36 place-items-center overflow-hidden rounded-full border border-[#d9edf5] bg-[#f6fbfe] text-[#0ea5e9] shadow-[0_20px_44px_-34px_rgba(14,165,233,0.55)] transition hover:border-[#0ea5e9]"
                    aria-label="Upload profile photo"
                    title="Upload profile photo"
                  >
                    {profile.photo_url ? (
                      <img src={profile.photo_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <UserRound size={54} />
                    )}
                    <span className="absolute mt-24 grid h-10 w-10 place-items-center rounded-full bg-white text-[#10b981] shadow-lg transition group-hover:scale-105">
                      <Camera size={18} />
                    </span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  <div className="mt-7 rounded-lg bg-[#e8f8f4] p-4 text-center">
                    <p className="text-xs font-medium text-[#63818f]">Role</p>
                    <p className="mt-1 text-lg font-semibold capitalize text-[#10b981]">{user.role}</p>
                  </div>
                </section>

                <section className="rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#63818f]">Account details</p>
                      <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Profile information</h2>
                    </div>
                    <LockKeyhole className="text-[#0ea5e9]" size={24} />
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-[#123247]">
                      First name
                      <input
                        value={profile.first_name}
                        onChange={(event) => updateField("first_name", event.target.value)}
                        className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                        required
                      />
                    </label>
                    <label className="block text-sm font-semibold text-[#123247]">
                      Last name
                      <input
                        value={profile.last_name}
                        onChange={(event) => updateField("last_name", event.target.value)}
                        className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                        required
                      />
                    </label>
                  </div>

                  <label className="mt-4 block text-sm font-semibold text-[#123247]">
                    Email
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                      required
                    />
                  </label>

                  <label className="mt-4 block text-sm font-semibold text-[#123247]">
                    Password edit option
                    <input
                      type="password"
                      value={profile.password}
                      onChange={(event) => updateField("password", event.target.value)}
                      className="mt-2 h-12 w-full rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-4 text-sm outline-none transition focus:border-[#0ea5e9]"
                      placeholder="New password"
                    />
                  </label>

                  {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0ea5e9] px-5 text-sm font-semibold text-white shadow-[0_16px_30px_-22px_rgba(14,165,233,0.9)] transition hover:bg-[#0284c7] disabled:opacity-70"
                    >
                      <Save size={17} /> {saving ? "Saving..." : "Save profile"}
                    </button>
                    {saved && <span className="text-sm font-semibold text-[#10b981]">Profile updated</span>}
                  </div>
                </section>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
