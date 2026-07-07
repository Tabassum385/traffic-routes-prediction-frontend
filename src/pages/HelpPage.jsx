import { HelpCircle, LifeBuoy, MapPinned, RadioTower, ShieldCheck, UserRound } from "lucide-react";
import AppSidebar from "../components/AppSidebar";

const helpCards = [
  {
    icon: MapPinned,
    title: "Route planning",
    text: "Use the map page to search Bangladesh locations, pick source and destination points, and compare AI optimal routes.",
    tone: "bg-sky-50 text-[#0ea5e9]",
  },
  {
    icon: ShieldCheck,
    title: "Admin access",
    text: "Only admin accounts can open the dashboard. Normal users can plan routes, update profiles, and view account notifications.",
    tone: "bg-emerald-50 text-[#10b981]",
  },
  {
    icon: UserRound,
    title: "Account settings",
    text: "Open Settings to update your profile photo, name, email, or password. Profile and password updates appear in notifications.",
    tone: "bg-amber-50 text-amber-600",
  },
];

export default function HelpPage() {
  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <AppSidebar active="" />

        <div className="relative flex-1 overflow-hidden">
          <div className="admin-glow" aria-hidden="true" />
          <div className="relative z-10 h-full overflow-y-auto px-5 py-6 sm:px-8 lg:px-12">
            <header className="flex flex-col gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
                <RadioTower size={16} /> Help center
              </p>
              <h1 className="text-4xl font-semibold leading-tight text-[#123247] md:text-5xl">How can we help?</h1>
              <p className="max-w-2xl text-sm leading-6 text-[#63818f] md:text-base">
                Quick guidance for using Traffic Maps route planning, dashboard access, and account tools.
              </p>
            </header>

            <section className="mt-6 grid gap-5 xl:grid-cols-[1fr_0.8fr]">
              <div className="rounded-lg border border-[#d9edf5] bg-white/92 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Common topics</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Using the app</h2>
                  </div>
                  <HelpCircle className="text-[#0ea5e9]" size={24} />
                </div>

                <div className="mt-5 grid gap-3">
                  {helpCards.map(({ icon: Icon, title, text, tone }) => (
                    <article key={title} className="rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4">
                      <div className="flex gap-3">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${tone}`}>
                          <Icon size={18} />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#123247]">{title}</p>
                          <p className="mt-1 text-sm leading-6 text-[#63818f]">{text}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#d9edf5] bg-white/92 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Support</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Contact</h2>
                  </div>
                  <LifeBuoy className="text-[#10b981]" size={24} />
                </div>

                <div className="mt-5 rounded-lg bg-[#e8f8f4] p-4">
                  <p className="text-sm font-semibold text-[#0f3f58]">Course demo support</p>
                  <p className="mt-2 text-sm leading-6 text-[#63818f]">
                    For project questions, deployment checks, or login issues, contact the Traffic Maps team.
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[#10b981]">support@tmaps.com</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
