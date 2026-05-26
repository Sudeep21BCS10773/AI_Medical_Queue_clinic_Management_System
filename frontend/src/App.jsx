import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BrainCircuit,
  CalendarCheck2,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  FileHeart,
  HeartPulse,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Mic,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  X,
} from "lucide-react";

const features = [
  { icon: CalendarCheck2, title: "Smart appointments", text: "Online and walk-in bookings aligned to live doctor availability." },
  { icon: Activity, title: "Live queue", text: "Token tracking, priority handling and predicted waiting time." },
  { icon: FileHeart, title: "Connected EMR", text: "Prescriptions, reports and medical documents in one timeline." },
  { icon: CreditCard, title: "Billing and UPI", text: "GST-ready invoicing, payment status and digital receipts." },
  { icon: MessageCircle, title: "WhatsApp journeys", text: "Automated reminders, follow-ups and prescription delivery." },
  { icon: ShieldCheck, title: "Secure operations", text: "Role control, audit trails and protected clinical workflows." },
];

const aiModules = [
  { icon: Clock3, title: "Queue Prediction", description: "Forecast wait time from doctor pace, patient volume and priority cases.", metric: "31% less waiting" },
  { icon: BrainCircuit, title: "Symptom Pre-check", description: "Prepare concise complaint summaries for the consultation.", metric: "Faster intake" },
  { icon: Mic, title: "Voice Notes", description: "Turn spoken observations into structured draft clinical notes.", metric: "Hands-free" },
  { icon: BarChart3, title: "Clinic Insights", description: "Surface peak hours, utilization and revenue opportunities.", metric: "Daily trends" },
];

const plans = [
  { name: "Essential", price: "INR 2,499", description: "For a single-doctor clinic", items: ["500 patients", "Live token queue", "Invoices and reminders"] },
  { name: "Growth", price: "INR 6,999", description: "For high-volume clinics", items: ["5 doctors", "AI wait prediction", "EMR and analytics"], featured: true },
  { name: "Network", price: "Custom", description: "For multi-clinic groups", items: ["Unlimited locations", "Advanced controls", "Priority onboarding"] },
];

const startingQueue = [
  { token: "A-21", patient: "Riya Sharma", type: "Follow-up", wait: 0, status: "Now serving" },
  { token: "A-22", patient: "Mahesh Iyer", type: "Consultation", wait: 12, status: "Next" },
  { token: "A-23", patient: "Anita Rao", type: "Priority", wait: 19, status: "Waiting" },
  { token: "A-24", patient: "Farhan Khan", type: "Consultation", wait: 28, status: "Waiting" },
];

const appointments = [
  { time: "09:30", patient: "Riya Sharma", doctor: "Dr. A. Mehta", status: "In consultation" },
  { time: "10:00", patient: "Mahesh Iyer", doctor: "Dr. A. Mehta", status: "Checked in" },
  { time: "10:15", patient: "Anita Rao", doctor: "Dr. N. Shah", status: "Priority" },
  { time: "10:45", patient: "Neel Joshi", doctor: "Dr. N. Shah", status: "Confirmed" },
];

const roles = ["Admin", "Doctor", "Reception", "Patient"];

function App() {
  const [screen, setScreen] = useState(() => window.location.hash === "#dashboard" ? "dashboard" : "home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncScreen = () => setScreen(window.location.hash === "#dashboard" ? "dashboard" : "home");
    window.addEventListener("hashchange", syncScreen);
    return () => window.removeEventListener("hashchange", syncScreen);
  }, []);

  const openDashboard = () => {
    window.location.hash = "dashboard";
    setScreen("dashboard");
  };

  const exitDashboard = () => {
    window.history.pushState({}, "", window.location.pathname);
    setScreen("home");
  };

  return (
    <div className="min-h-screen bg-cloud text-ink">
      <AnimatePresence mode="wait">
        {screen === "home" ? (
          <motion.div key="home" animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} openDashboard={openDashboard} />
            <Hero openDashboard={openDashboard} />
            <Trusted />
            <Features />
            <AISection />
            <Preview openDashboard={openDashboard} />
            <Testimonials />
            <Pricing />
            <Contact />
            <Footer />
          </motion.div>
        ) : (
          <motion.div key="dashboard" animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Dashboard exitDashboard={exitDashboard} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Header({ menuOpen, setMenuOpen, openDashboard }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/60 bg-cloud/80 backdrop-blur-xl">
      <nav className="container flex h-20 items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-8 text-sm font-medium text-slate md:flex">
          <a href="#features">Features</a>
          <a href="#ai">AI capabilities</a>
          <a href="#pricing">Pricing</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <button className="button-ghost">Sign in</button>
          <button className="button-primary" onClick={openDashboard}>View dashboard</button>
        </div>
        <button className="md:hidden" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>
      {menuOpen && (
        <div className="space-y-4 border-t bg-white px-6 py-5 md:hidden">
          {["Features", "AI capabilities", "Pricing", "Contact"].map((item) => (
            <a key={item} href={`#${item.split(" ")[0].toLowerCase()}`} className="block text-slate" onClick={() => setMenuOpen(false)}>{item}</a>
          ))}
          <button className="button-primary w-full" onClick={openDashboard}>View dashboard</button>
        </div>
      )}
    </header>
  );
}

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sea text-white shadow-glow">
        <HeartPulse size={23} />
      </div>
      <div>
        <p className={`font-display text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>MediFlow <span className="text-mint">AI</span></p>
        <p className={`text-[10px] font-semibold uppercase tracking-[.18em] ${light ? "text-white/55" : "text-slate"}`}>Clinic OS</p>
      </div>
    </div>
  );
}

function Hero({ openDashboard }) {
  return (
    <section className="overflow-hidden pb-16 pt-32 lg:pb-28 lg:pt-44">
      <div className="container grid items-center gap-14 lg:grid-cols-[1.02fr_.98fr]">
        <motion.div className="min-w-0" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <div className="eyebrow"><Sparkles size={15} /> AI-powered clinic management for India</div>
          <h1 className="mt-7 max-w-xl font-display text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Care moves faster with an intelligent queue.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate">
            Digitize appointments, consultations, billing and patient communication while AI predicts waits and guides each clinic day.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button className="button-primary px-7 py-4" onClick={openDashboard}>Explore live dashboard <ArrowRight size={18} /></button>
            <a className="button-secondary px-7 py-4" href="#contact">Book product demo</a>
          </div>
          <div className="mt-11 grid grid-cols-3 gap-3 sm:flex sm:gap-8">
            <Stat number="12 min" label="Average wait saved" />
            <Stat number="98.2%" label="Patient updates sent" />
            <Stat number="24/7" label="Queue visibility" />
          </div>
        </motion.div>
        <HeroPanel />
      </div>
    </section>
  );
}

function Stat({ number, label }) {
  return <div><p className="font-display text-2xl font-bold">{number}</p><p className="mt-1 text-xs text-slate">{label}</p></div>;
}

function HeroPanel() {
  return (
    <motion.div className="relative min-w-0" initial={{ opacity: 0, x: 25 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65, delay: 0.1 }}>
      <div className="orb absolute -right-16 -top-24 h-80 w-80 bg-mint/25" />
      <div className="glass-panel relative overflow-hidden p-5 sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <div><p className="text-xs text-slate">Tuesday, 25 May</p><p className="mt-1 font-display text-lg font-bold">Good morning, Sunrise Clinic</p></div>
          <div className="rounded-xl bg-white p-3 text-sea"><Bell size={18} /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MiniMetric title="Appointments" value="46" change="+12%" />
          <MiniMetric title="Wait time" value="12m" change="-31%" good />
          <MiniMetric title="Revenue" value="42.8k" change="+8%" />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_156px]">
          <div className="rounded-2xl bg-white p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate">Live queue</p>
            <div className="mt-5 flex items-end gap-5">
              <div><p className="text-xs text-slate">Now serving</p><p className="font-display text-4xl font-bold text-sea">A-21</p></div>
              <div className="mb-1 h-10 w-px bg-slate/15" />
              <div><p className="text-xs text-slate">Next</p><p className="font-display text-2xl font-bold">A-22</p></div>
            </div>
            <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-sea">AI estimate: 12 mins</div>
          </div>
          <div className="rounded-2xl bg-sea p-4 text-white">
            <p className="text-xs text-white/65">Efficiency</p>
            <p className="mt-2 font-display text-3xl font-bold">91%</p>
            <div className="mt-5 flex h-20 items-end gap-2">
              {[35, 62, 46, 84, 68].map((height, i) => <span key={i} style={{ height: `${height}%` }} className="w-full rounded-t bg-white/25 last:bg-mint" />)}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MiniMetric({ title, value, change, good }) {
  return <div className="rounded-2xl border border-white bg-white/70 p-4"><p className="text-xs text-slate">{title}</p><p className="mt-2 font-display text-2xl font-bold">{value}</p><p className={`mt-1 text-xs font-semibold ${good ? "text-mint" : "text-sea"}`}>{change} today</p></div>;
}

function Trusted() {
  return (
    <section className="container pb-14">
      <div className="rounded-3xl border border-teal-900/5 bg-white px-6 py-7 text-center shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[.22em] text-slate">Built for every outpatient care setting</p>
        <div className="mt-6 flex flex-wrap justify-center gap-x-12 gap-y-4 font-display text-lg font-bold text-slate/65">
          <span>Family Clinics</span><span>Diagnostics</span><span>Dental Care</span><span>Specialty Centres</span><span>Hospital OPDs</span>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="section-space">
      <SectionHeading label="One connected workflow" title="Everything your clinic needs to run beautifully" text="From the first booking to the final invoice, every touchpoint stays fast, visible and coordinated." />
      <div className="container mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, text }, index) => (
          <motion.article key={title} className="feature-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}>
            <div className="icon-box"><Icon size={22} /></div>
            <h3 className="mt-6 font-display text-xl font-bold">{title}</h3>
            <p className="mt-3 leading-7 text-slate">{text}</p>
            <span className="mt-7 flex items-center gap-1 text-sm font-semibold text-sea">Learn more <ChevronRight size={16} /></span>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function AISection() {
  return (
    <section id="ai" className="section-space bg-ink text-white">
      <div className="container">
        <SectionHeading dark label="Clinical intelligence" title="AI that supports the care journey" text="Purpose-built assistance for operational speed, with clinicians kept in control of clinical decisions." />
        <div className="mt-12 grid gap-4 lg:grid-cols-4">
          {aiModules.map(({ icon: Icon, title, description, metric }) => (
            <div key={title} className="rounded-3xl border border-white/10 bg-white/[.055] p-6">
              <Icon className="text-mint" />
              <p className="mt-6 font-display text-lg font-bold">{title}</p>
              <p className="mt-3 min-h-20 text-sm leading-6 text-white/62">{description}</p>
              <p className="mt-5 rounded-full bg-mint/15 px-3 py-2 text-center text-xs font-semibold text-mint">{metric}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Preview({ openDashboard }) {
  return (
    <section className="section-space">
      <SectionHeading label="Command center" title="Real-time clarity for every role" text="Doctors, reception staff, administrators and patients see the information they need, when they need it." />
      <div className="container mt-12">
        <div className="rounded-[32px] border border-teal-900/5 bg-white p-3 shadow-glow sm:p-6">
          <div className="grid overflow-hidden rounded-3xl bg-[#f5faf9] lg:grid-cols-[220px_1fr]">
            <div className="hidden bg-ink p-6 text-white lg:block">
              <Logo light />
              {["Overview", "Queue", "Patients", "Appointments", "Billing", "Analytics"].map((item, i) => (
                <div key={item} className={`mt-7 rounded-xl px-3 py-3 text-sm ${i === 0 ? "bg-white/10 text-white" : "text-white/55"}`}>{item}</div>
              ))}
            </div>
            <div className="p-5 sm:p-8">
              <div className="flex justify-between"><div><p className="text-sm text-slate">Clinic overview</p><h3 className="font-display text-2xl font-bold">Today at a glance</h3></div><button className="button-primary hidden sm:flex" onClick={openDashboard}>Open live view</button></div>
              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <MiniMetric title="Today's visits" value="46" change="+12%" />
                <MiniMetric title="Queue efficiency" value="91%" change="+7%" />
                <MiniMetric title="Collections" value="INR 42.8k" change="+8%" />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-white p-5"><p className="font-semibold">Upcoming patients</p>{appointments.slice(0, 3).map((apt) => <div className="mt-4 flex justify-between text-sm" key={apt.patient}><span className="text-slate">{apt.time}</span><span className="font-medium">{apt.patient}</span><span className="text-sea">{apt.status}</span></div>)}</div>
                <div className="rounded-2xl bg-white p-5"><p className="font-semibold">AI insight</p><p className="mt-5 text-sm leading-7 text-slate">Peak load expected between <strong className="text-ink">11:00 and 12:30</strong>. Open one additional consultation lane to lower waits by 9 minutes.</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="pb-20">
      <div className="container grid gap-5 lg:grid-cols-[.8fr_1fr_1fr]">
        <div><p className="eyebrow">Trusted teams</p><h2 className="mt-5 font-display text-3xl font-bold">Care teams deserve calmer days.</h2></div>
        {[
          ["Our reception team finally has one view for arrivals, tokens and billing.", "Dr. Sneha Kulkarni", "Lotus Family Clinic"],
          ["Wait-time updates changed the patient experience in our diagnostics center.", "Arjun Malhotra", "CareScan Diagnostics"],
        ].map(([quote, name, clinic]) => (
          <article className="rounded-3xl bg-white p-7 shadow-soft" key={name}>
            <p className="leading-8 text-ink">"{quote}"</p>
            <p className="mt-7 font-semibold">{name}</p><p className="text-sm text-slate">{clinic}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="section-space bg-white">
      <SectionHeading label="Simple pricing" title="Plans that grow with your clinic" text="Start with digital operations and activate intelligent automation as your care network expands." />
      <div className="container mt-12 grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.name} className={`relative rounded-3xl p-8 ${plan.featured ? "bg-ink text-white shadow-glow" : "border border-teal-900/10 bg-cloud"}`}>
            {plan.featured && <span className="absolute right-6 top-6 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-ink">Popular</span>}
            <p className="font-display text-xl font-bold">{plan.name}</p>
            <p className={`mt-2 text-sm ${plan.featured ? "text-white/60" : "text-slate"}`}>{plan.description}</p>
            <p className="mt-8 font-display text-4xl font-bold">{plan.price}<span className="text-sm font-medium opacity-55">{plan.price !== "Custom" && "/month"}</span></p>
            <button className={`mt-8 w-full ${plan.featured ? "button-primary" : "button-secondary"}`}>Start free pilot</button>
            <div className="mt-8 space-y-4">
              {plan.items.map((item) => <p className="flex items-center gap-3 text-sm" key={item}><Check size={17} className="text-mint" />{item}</p>)}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="section-space">
      <div className="container grid overflow-hidden rounded-[32px] bg-sea text-white lg:grid-cols-[.9fr_1.1fr]">
        <div className="p-9 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-mint">Launch your digital clinic</p>
          <h2 className="mt-5 font-display text-4xl font-bold">See MediFlow AI in action.</h2>
          <p className="mt-5 leading-8 text-white/70">Book a guided walkthrough designed around your patient volume and clinic workflow.</p>
        </div>
        <form className="m-3 grid gap-4 rounded-[26px] bg-white p-6 text-ink sm:m-6 sm:p-8" onSubmit={(event) => event.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Your name" placeholder="Dr. Priya Shah" />
            <Input label="Clinic name" placeholder="Sunrise Clinic" />
          </div>
          <Input label="Work email" placeholder="doctor@clinic.in" />
          <Input label="Monthly patient visits" placeholder="Select clinic volume" />
          <button className="button-primary mt-2 justify-center py-4">Request a demo <ArrowRight size={18} /></button>
        </form>
      </div>
    </section>
  );
}

function Input({ label, placeholder }) {
  return <label className="text-sm font-medium">{label}<input className="mt-2 w-full rounded-xl border border-teal-900/10 bg-cloud px-4 py-3 font-normal outline-none transition focus:border-mint" placeholder={placeholder} /></label>;
}

function Footer() {
  return (
    <footer className="border-t border-teal-900/5 bg-white py-9">
      <div className="container flex flex-col items-center justify-between gap-5 sm:flex-row">
        <Logo />
        <p className="text-sm text-slate">Copyright 2026 MediFlow AI. Intelligent care operations.</p>
      </div>
    </footer>
  );
}

function SectionHeading({ label, title, text, dark = false }) {
  return (
    <div className="container text-center">
      <p className={`text-xs font-bold uppercase tracking-[.2em] ${dark ? "text-mint" : "text-sea"}`}>{label}</p>
      <h2 className={`mx-auto mt-5 max-w-2xl font-display text-4xl font-bold tracking-tight ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      <p className={`mx-auto mt-5 max-w-2xl leading-8 ${dark ? "text-white/62" : "text-slate"}`}>{text}</p>
    </div>
  );
}

function Dashboard({ exitDashboard }) {
  const [role, setRole] = useState("Admin");
  const [queue, setQueue] = useState(startingQueue);
  const [toast, setToast] = useState("");
  const nextWait = queue[1]?.wait ?? 0;
  const metrics = useMemo(() => ({
    Admin: [["Appointments", "46", "+12%"], ["Revenue", "INR 42.8k", "+8%"], ["Avg. wait", `${nextWait} min`, "-31%"]],
    Doctor: [["Patients today", "18", "4 waiting"], ["Consulted", "9", "On track"], ["Avg. session", "14 min", "-2 min"]],
    Reception: [["Checked in", "27", "+6"], ["Unpaid bills", "3", "INR 4.2k"], ["Queue wait", `${nextWait} min`, "Live"]],
    Patient: [["Token", "A-22", "Next"], ["Wait estimate", `${nextWait} min`, "Live"], ["Reports", "4", "Available"]],
  }), [nextWait]);

  function serveNext() {
    if (queue.length < 2) return;
    setQueue((current) => current.slice(1).map((patient, index) => ({ ...patient, wait: Math.max(0, patient.wait - 12), status: index === 0 ? "Now serving" : index === 1 ? "Next" : "Waiting" })));
    setToast("Queue advanced. Waiting-time predictions refreshed.");
  }

  function createWalkIn() {
    const number = 21 + queue.length + Math.floor(Math.random() * 3);
    setQueue((current) => [...current, { token: `A-${number}`, patient: "New walk-in patient", type: "Consultation", wait: nextWait + 18, status: "Waiting" }]);
    setToast("Walk-in registered and token issued.");
  }

  return (
    <div className="min-h-screen bg-[#f5faf9] lg:flex">
      <aside className="bg-ink px-5 py-5 text-white lg:min-h-screen lg:w-64 lg:p-6">
        <div className="flex items-center justify-between"><Logo light /><button className="text-white/60 lg:hidden" onClick={exitDashboard}><X /></button></div>
        <div className="mt-8 hidden lg:block">
          {[
            [LayoutDashboard, "Overview"], [Activity, "Live queue"], [CalendarCheck2, "Appointments"], [Users, "Patients"], [FileHeart, "Prescriptions"], [CreditCard, "Billing"], [BarChart3, "Analytics"],
          ].map(([Icon, name], i) => <div key={name} className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${i === 0 ? "bg-white/10 text-white" : "text-white/55"}`}><Icon size={18} />{name}</div>)}
          <button className="mt-14 flex items-center gap-2 text-sm text-white/60" onClick={exitDashboard}><ChevronRight className="rotate-180" size={18} /> Back to website</button>
        </div>
      </aside>
      <main className="flex-1 px-5 py-6 sm:px-8 lg:p-9">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div><p className="text-sm text-slate">Sunrise Multispecialty Clinic</p><h1 className="font-display text-3xl font-bold">{role} dashboard</h1></div>
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-1.5 shadow-soft">
            {roles.map((item) => <button key={item} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${item === role ? "bg-sea text-white" : "text-slate"}`} onClick={() => setRole(item)}>{item}</button>)}
          </div>
        </div>
        <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex justify-between rounded-xl border border-mint/20 bg-emerald-50 px-4 py-3 text-sm text-sea"><span>{toast}</span><button onClick={() => setToast("")}><X size={16} /></button></motion.div>}</AnimatePresence>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {metrics[role].map(([label, value, detail]) => (
            <div key={label} className="rounded-2xl bg-white p-5 shadow-soft"><p className="text-sm text-slate">{label}</p><div className="mt-3 flex items-end justify-between"><p className="font-display text-3xl font-bold">{value}</p><span className="text-xs font-semibold text-mint">{detail}</span></div></div>
          ))}
        </div>
        <div className="mt-5 grid gap-5 xl:grid-cols-[1.07fr_.93fr]">
          <QueuePanel queue={queue} serveNext={serveNext} createWalkIn={createWalkIn} />
          <AppointmentsPanel role={role} />
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <AnalyticsPanel />
          <InsightsPanel />
        </div>
      </main>
    </div>
  );
}

function QueuePanel({ queue, serveNext, createWalkIn }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-center justify-between"><div><p className="font-display text-xl font-bold">Live queue</p><p className="text-sm text-slate">General consultation lane</p></div><span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-sea">Live updates</span></div>
      <div className="my-6 flex rounded-2xl bg-sea p-5 text-white">
        <div className="flex-1"><p className="text-xs text-white/65">Now serving</p><p className="mt-2 font-display text-4xl font-bold">{queue[0]?.token || "-"}</p></div>
        <div className="border-l border-white/20 pl-6"><p className="text-xs text-white/65">Estimated next wait</p><p className="mt-2 font-display text-3xl font-bold">{queue[1]?.wait ?? 0} min</p></div>
      </div>
      <div className="space-y-3">
        {queue.slice(0, 4).map((patient) => (
          <div key={patient.token} className="grid grid-cols-[55px_1fr_auto] items-center rounded-xl border border-teal-900/5 p-3 text-sm">
            <span className="font-bold text-sea">{patient.token}</span>
            <div><p className="font-medium">{patient.patient}</p><p className="text-xs text-slate">{patient.type}</p></div>
            <span className="text-xs text-slate">{patient.status}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex gap-3"><button className="button-primary flex-1 justify-center" onClick={serveNext}>Call next</button><button className="button-secondary flex-1" onClick={createWalkIn}>Add walk-in</button></div>
    </section>
  );
}

function AppointmentsPanel({ role }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-soft sm:p-6">
      <div className="flex justify-between"><div><p className="font-display text-xl font-bold">{role === "Patient" ? "My appointments" : "Today's appointments"}</p><p className="text-sm text-slate">Tuesday, 25 May 2026</p></div><CalendarCheck2 className="text-sea" /></div>
      <div className="mt-6 space-y-4">
        {appointments.map((appointment) => (
          <div key={appointment.patient} className="flex items-center gap-4">
            <span className="w-12 text-sm text-slate">{appointment.time}</span>
            <div className="h-10 w-1 rounded-full bg-mint/50" />
            <div className="flex-1"><p className="text-sm font-semibold">{appointment.patient}</p><p className="text-xs text-slate">{appointment.doctor}</p></div>
            <span className="hidden rounded-lg bg-cloud px-2 py-2 text-xs text-sea sm:block">{appointment.status}</span>
          </div>
        ))}
      </div>
      <button className="button-secondary mt-7 w-full">View all appointments</button>
    </section>
  );
}

function AnalyticsPanel() {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-soft">
      <div className="flex justify-between"><div><p className="font-display text-xl font-bold">Patient arrivals</p><p className="text-sm text-slate">Hourly load forecast</p></div><span className="text-sm font-semibold text-sea">Today</span></div>
      <div className="mt-7 flex h-36 items-end gap-3">
        {[28, 48, 61, 87, 100, 74, 48, 37].map((height, index) => (
          <div key={height} className="flex h-full flex-1 flex-col justify-end gap-2">
            <motion.div initial={{ height: 0 }} animate={{ height: `${height}%` }} className={`rounded-t-lg ${index === 4 ? "bg-mint" : "bg-sea/15"}`} />
            <p className="text-center text-[11px] text-slate">{`${9 + index}:00`}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function InsightsPanel() {
  return (
    <section className="rounded-2xl bg-ink p-6 text-white shadow-soft">
      <div className="flex items-center gap-2 text-mint"><BrainCircuit size={19} /><p className="text-xs font-bold uppercase tracking-widest">AI insights</p></div>
      <p className="mt-5 font-display text-xl font-bold">Prepare for the 11 AM peak</p>
      <p className="mt-3 text-sm leading-7 text-white/65">Wait time may rise to 24 minutes. Assign Dr. Shah to general consultation for the next hour.</p>
      <div className="mt-5 rounded-xl bg-white/[.07] p-4 text-sm"><span className="text-mint">Recommended:</span> Notify 6 waiting patients via WhatsApp.</div>
    </section>
  );
}

export default App;
