import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HelpCircle, LogIn, LogOut, Mail, UserRound, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function initials(user) {
  const first = user?.first_name?.[0] || "";
  const last = user?.last_name?.[0] || "";
  return `${first}${last}`.toUpperCase() || "U";
}

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        title="Account"
        onClick={() => setOpen((value) => !value)}
        className="grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-[#d9edf5] bg-white text-[#0ea5e9] shadow-[0_14px_26px_-20px_rgba(14,165,233,0.9)] transition hover:border-[#0ea5e9] hover:bg-[#ecf9fd]"
      >
        {user?.photo_url ? (
          <img src={user.photo_url} alt="" className="h-full w-full object-cover" />
        ) : user ? (
          <span className="grid h-full w-full place-items-center bg-[#e8f8f4] text-sm font-bold text-[#10b981]">
            {initials(user)}
          </span>
        ) : (
          <UserRound size={22} />
        )}
      </button>

      {open && (
        <div className="absolute bottom-0 left-[58px] z-[900] w-72 rounded-lg border border-[#d9edf5] bg-white p-4 text-left shadow-[0_26px_58px_-26px_rgba(14,60,82,0.36)]">
          {user ? (
            <>
              <div className="flex items-center gap-3 border-b border-[#e2f0f5] pb-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-[#d9edf5] bg-[#e8f8f4] text-sm font-bold text-[#10b981]">
                  {user.photo_url ? <img src={user.photo_url} alt="" className="h-full w-full object-cover" /> : initials(user)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-[#123247]">Hello {user.first_name}</p>
                  <p className="mt-0.5 flex min-w-0 items-center gap-1 truncate text-xs text-[#63818f]">
                    <Mail size={12} /> {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <Link
                  to="/help"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#d9edf5] bg-[#f6fbfe] px-3 py-3 text-sm font-semibold text-[#245064] transition hover:border-[#0ea5e9] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
                >
                  <HelpCircle size={17} /> Help center
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-3 text-sm font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100"
                >
                  <LogOut size={17} /> Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-[#e2f0f5] pb-4">
                <p className="text-base font-semibold text-[#123247]">Hello Guest</p>
                <p className="mt-1 text-xs leading-5 text-[#63818f]">Login to unlock profile settings and account notifications.</p>
              </div>
              <div className="mt-3 space-y-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-[#0ea5e9] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#0284c7]"
                >
                  <LogIn size={17} /> Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg border border-[#cde7ef] bg-white px-3 py-3 text-sm font-semibold text-[#0f3f58] transition hover:border-[#10b981] hover:bg-[#e8f8f4]"
                >
                  <UserPlus size={17} /> Signup
                </Link>
                <Link
                  to="/help"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold text-[#63818f] transition hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
                >
                  <HelpCircle size={17} /> Help
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
