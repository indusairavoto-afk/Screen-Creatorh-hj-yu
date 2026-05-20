import { Link, useLocation } from "wouter";
import {
  Check,
  Crown,
  Download,
  Smartphone,
  Tablet,
  Layout,
  Palette,
  Upload,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle,
  Globe,
  RotateCcw,
  X,
  Star,
  MousePointer2,
  Layers,
} from "lucide-react";
import { UpgradeModal } from "@/components/upgrade-modal";
import * as React from "react";

function BeforeAfterSlider() {
  const [pos, setPos] = React.useState(50);
  const [dragging, setDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  function getPercent(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 50;
    return Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
  }

  function onPointerDown(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    setPos(getPercent(e.clientX));
  }
  function onPointerUp() { setDragging(false); }

  return (
    <div className="mx-auto max-w-4xl px-6">
      {/* Label row */}
      <div className="mb-6 flex items-center justify-between text-sm font-bold">
        <span className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 text-black/50">
          <span className="h-2 w-2 rounded-full bg-black/20" /> Before — raw screenshot
        </span>
        <span className="flex items-center gap-2 rounded-full bg-black px-3 py-1.5 text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#a3e635]" /> After — ScreenCraft slide
        </span>
      </div>

      {/* Slider container */}
      <div
        ref={containerRef}
        className="relative h-[480px] w-full overflow-hidden rounded-3xl border border-black/10 shadow-2xl shadow-black/10 select-none"
        style={{ cursor: dragging ? "grabbing" : "col-resize" }}
      >
        {/* AFTER — full width (right side) */}
        <div className="absolute inset-0 flex items-center justify-center"
          style={{ background: "linear-gradient(145deg, #0f0f0f 0%, #1a1a2e 40%, #0d1b4b 100%)" }}>
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          {/* Glow blobs */}
          <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full opacity-30 blur-[80px]" style={{ background: "#818cf8" }} />
          <div className="absolute right-1/4 bottom-1/4 h-48 w-48 rounded-full opacity-20 blur-[60px]" style={{ background: "#a3e635" }} />

          <div className="relative flex flex-col items-center text-center px-8">
            {/* Eyebrow label */}
            <div className="mb-3 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white/60 backdrop-blur">
              MEET YOUR APP
            </div>
            {/* Headline */}
            <h3 className="text-3xl font-black leading-tight text-white md:text-4xl">
              Track habits.<br />
              <span style={{ background: "linear-gradient(135deg,#a3e635,#34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                Build streaks.
              </span>
            </h3>
            {/* Device mockup */}
            <div className="relative mt-6 h-[200px] w-[100px]">
              <div className="absolute inset-0 rounded-[22px] border-[5px] border-white/20 overflow-hidden shadow-2xl">
                <div className="h-full w-full" style={{ background: "linear-gradient(160deg,#818cf8,#c084fc)" }}>
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-3">
                    <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div className="h-1.5 w-14 rounded-full bg-white/30" />
                    <div className="h-1.5 w-10 rounded-full bg-white/20" />
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -right-10 top-4 rounded-xl bg-[#a3e635] px-2.5 py-1.5 shadow-lg">
                <div className="text-[9px] font-black text-black">🔥 42 day streak</div>
              </div>
            </div>
            {/* Stars */}
            <div className="mt-5 flex items-center gap-1">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-[#a3e635] text-[#a3e635]" />)}
              <span className="ml-2 text-xs font-bold text-white/50">4.9 · 12k reviews</span>
            </div>
          </div>

          {/* AFTER label */}
          <div className="absolute bottom-4 right-4 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-white/60 backdrop-blur">
            ScreenCraft ✦
          </div>
        </div>

        {/* BEFORE — clipped to left of handle */}
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <div className="absolute inset-0 bg-[#e8e6e1] flex items-center justify-center">
            {/* Messy "no design" look */}
            <div className="flex flex-col items-center gap-4 px-12">
              <div className="text-[10px] font-mono text-black/30 self-start">screenshot_final_v3_USE_THIS.png</div>
              {/* Raw screenshot sim */}
              <div className="relative h-[220px] w-[110px] rounded-[18px] overflow-hidden border border-black/10 bg-white shadow-sm">
                <div className="absolute inset-0 bg-[#f0f0f0] flex flex-col">
                  <div className="h-6 bg-black/5 flex items-center px-2 gap-1">
                    <div className="h-2 w-10 rounded-full bg-black/20" />
                  </div>
                  <div className="flex-1 p-2 space-y-1.5">
                    {[80, 60, 70, 50, 65].map((w, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <div className="h-3 w-3 rounded-sm bg-black/10 shrink-0" />
                        <div className="h-2 rounded-full bg-black/10" style={{ width: `${w}%` }} />
                      </div>
                    ))}
                    <div className="mt-2 h-16 w-full rounded-lg bg-black/5" />
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs font-bold text-black/40">Plain screenshot</div>
                <div className="mt-0.5 text-[10px] text-black/25">No design. No headline. No conversion.</div>
              </div>
            </div>

            {/* BEFORE label */}
            <div className="absolute bottom-4 left-4 rounded-full bg-black/10 px-3 py-1 text-[10px] font-bold text-black/40">
              Before
            </div>
          </div>
        </div>

        {/* Drag handle */}
        <div
          className="absolute inset-y-0 z-20 flex items-center"
          style={{ left: `calc(${pos}% - 1px)` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          {/* Line */}
          <div className="h-full w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
          {/* Handle pill */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-10 w-10 cursor-grab items-center justify-center rounded-full bg-white shadow-xl ring-2 ring-black/10 active:cursor-grabbing"
            style={{ filter: "drop-shadow(0 0 8px rgba(163,230,53,0.5))" }}
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5 fill-black/40">
              <path d="M7 4l-3 3 3 3M13 4l3 3-3 3M7 10l-3 3 3 3M13 10l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" className="text-black/50" />
            </svg>
          </div>
        </div>
      </div>

      {/* Hint */}
      <p className="mt-4 text-center text-xs text-black/30">← drag to compare →</p>
    </div>
  );
}

function MarqueeTrack({ items }: { items: string[] }) {
  return (
    <div className="relative overflow-hidden border-y-2 border-black/10 bg-black py-4">
      <div
        className="flex whitespace-nowrap"
        style={{ animation: "marquee 22s linear infinite" }}
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="mx-8 inline-flex items-center gap-3 text-sm font-bold text-white/80">
            <span className="h-2 w-2 rounded-full" style={{ background: i % 3 === 0 ? "#a3e635" : i % 3 === 1 ? "#818cf8" : "#fb923c" }} />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [upgradeOpen, setUpgradeOpen] = React.useState(false);
  const [, navigate] = useLocation();
  const [dragActive, setDragActive] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [analyzeError, setAnalyzeError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [hovered, setHovered] = React.useState<number | null>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const resp = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await resp.json() as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error || "Analysis failed");
      sessionStorage.setItem("screencraft:ai-quickstart", JSON.stringify(data));
      navigate("/editor");
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
      setAnalyzing(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) void handleFile(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = "";
  }

  const marqueeItems = [
    "App Store Screenshots", "Google Play Banners", "AI-Powered Layouts",
    "10 Premium Themes", "Multi-locale Export", "Drag & Drop Editor",
    "7 Slide Templates", "One-Click Export", "No Sign-up Required",
  ];

  const features = [
    {
      icon: <Zap className="h-5 w-5" />,
      title: "Live full-resolution preview",
      desc: "Canvas renders at the true export size — what you see is exactly what you get.",
      size: "lg",
      accent: "#a3e635",
    },
    {
      icon: <Download className="h-5 w-5" />,
      title: "One-click bundle export",
      desc: "ZIP with every Apple & Google size.",
      size: "sm",
      accent: "#818cf8",
    },
    {
      icon: <Layout className="h-5 w-5" />,
      title: "7 layouts",
      desc: "Hero, split, two-devices & more.",
      size: "sm",
      accent: "#fb923c",
    },
    {
      icon: <Globe className="h-5 w-5" />,
      title: "Multi-locale auto-translate",
      desc: "AI translates all slide text into any language in seconds. All locales × all sizes bundled automatically.",
      size: "lg",
      accent: "#34d399",
    },
    {
      icon: <Palette className="h-5 w-5" />,
      title: "10 themes",
      desc: "Switch visual tone instantly.",
      size: "sm",
      accent: "#f472b6",
    },
    {
      icon: <RotateCcw className="h-5 w-5" />,
      title: "50-step undo",
      desc: "Experiment freely with full history.",
      size: "sm",
      accent: "#60a5fa",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-black font-sans">
      <style>{`
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes float { 0%,100% { transform: translateY(0px) rotate(-2deg); } 50% { transform: translateY(-12px) rotate(-2deg); } }
        @keyframes float2 { 0%,100% { transform: translateY(0px) rotate(2deg); } 50% { transform: translateY(-8px) rotate(2deg); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .float-1 { animation: float 5s ease-in-out infinite; }
        .float-2 { animation: float2 6s ease-in-out infinite 1s; }
        .gradient-border { background: linear-gradient(white, white) padding-box, linear-gradient(135deg, #a3e635, #818cf8, #fb923c) border-box; border: 2px solid transparent; }
        .noise { background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E"); }
      `}</style>

      {/* Navbar */}
      <nav className="fixed top-0 z-50 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-4">
          <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/80 px-5 py-3 backdrop-blur-xl shadow-sm shadow-black/5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black">
                <Smartphone className="h-4 w-4 text-white" />
              </div>
              <span className="text-base font-black tracking-tight">ScreenCraft</span>
            </div>
            <div className="hidden items-center gap-7 text-sm font-medium text-black/50 md:flex">
              <a href="#features" className="transition-colors hover:text-black">Features</a>
              <a href="#pricing" className="transition-colors hover:text-black">Pricing</a>
              <a href="#how-it-works" className="transition-colors hover:text-black">How it works</a>
            </div>
            <Link
              href="/editor"
              className="flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white transition-all hover:bg-black/80 active:scale-95"
            >
              Open Editor <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-0">
        {/* Gradient blob bg */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[15%] top-[10%] h-[500px] w-[500px] rounded-full bg-[#a3e635]/20 blur-[120px]" />
          <div className="absolute right-[10%] top-[20%] h-[400px] w-[400px] rounded-full bg-[#818cf8]/20 blur-[100px]" />
          <div className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[#fb923c]/10 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6">
          {/* Badge */}
          <div className="flex justify-center">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-[#a3e635]" />
              <span className="text-black/60">AI-Powered Screenshot Generator</span>
              <span className="rounded-full bg-black px-2 py-0.5 text-[10px] font-bold text-white">NEW</span>
            </div>
          </div>

          {/* Headline */}
          <div className="text-center">
            <h1 className="mx-auto max-w-5xl text-[clamp(3rem,8vw,6.5rem)] font-black leading-[0.95] tracking-[-0.03em] text-black">
              App Store
              <br />
              <span className="relative inline-block">
                <span
                  style={{
                    background: "linear-gradient(135deg, #a3e635 0%, #34d399 50%, #818cf8 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Screenshots
                </span>
              </span>
              {" "}that{" "}
              <span className="relative">
                <span
                  style={{
                    background: "linear-gradient(135deg, #fb923c, #f472b6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  convert.
                </span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 9 Q75 2 150 7 Q225 12 298 5" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
                </svg>
              </span>
            </h1>

            <p className="mx-auto mt-8 max-w-xl text-lg text-black/50 leading-relaxed">
              Design professional App Store and Google Play screenshots in minutes.
              AI picks your theme, writes headlines, and exports every size — no design skills needed.
            </p>

            {/* CTA row */}
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInput}
              />
              <button
                onClick={() => !analyzing && fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                disabled={analyzing}
                className={`group relative flex items-center gap-2.5 overflow-hidden rounded-2xl px-7 py-4 text-base font-bold text-white shadow-lg transition-all active:scale-95 ${
                  analyzing ? "bg-black/50 cursor-wait" : dragActive ? "bg-[#a3e635] text-black scale-105" : "bg-black hover:bg-black/80"
                }`}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: "linear-gradient(135deg, rgba(163,230,53,0.15), rgba(129,140,248,0.15))" }} />
                {analyzing ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
                      <path d="M12 2 a10 10 0 0 1 10 10" stroke="#a3e635" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    Analyzing your app…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {dragActive ? "Drop it!" : "Upload & AI-Generate"}
                  </>
                )}
              </button>
              <Link
                href="/editor"
                className="flex items-center gap-2 rounded-2xl border-2 border-black/10 bg-white px-7 py-4 text-base font-bold text-black shadow-sm transition-all hover:border-black/30 hover:shadow-md active:scale-95"
              >
                <MousePointer2 className="h-4 w-4" />
                Start from blank
              </Link>
            </div>

            {analyzeError && (
              <div className="mt-4 inline-flex rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
                {analyzeError}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-sm text-black/40">
              {["Free forever", "No sign-up required", "Exports in 30 seconds"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle className="h-3.5 w-3.5 text-[#a3e635]" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Floating device mockups */}
          <div className="relative mx-auto mt-16 h-[480px] max-w-4xl select-none">
            {/* Center card — main editor */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[520px] overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl shadow-black/15">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-black/8 bg-black/[0.03] px-4 py-2.5">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#ffbe2e]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#28ca41]" />
                </div>
                <div className="mx-auto flex items-center gap-1.5 rounded-md bg-black/5 px-3 py-0.5 text-[10px] text-black/40">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  screencraft.app/editor
                </div>
              </div>
              <div className="flex h-[340px]">
                {/* Sidebar */}
                <div className="w-40 shrink-0 border-r border-black/[0.07] bg-black/[0.02] p-2 space-y-1.5">
                  {[
                    { label: "HERO SLIDE", dot: "bg-[#a3e635]", active: true },
                    { label: "FEATURE 01", dot: "bg-[#818cf8]", active: false },
                    { label: "FEATURE 02", dot: "bg-[#fb923c]", active: false },
                    { label: "FEATURE 03", dot: "bg-[#f472b6]", active: false },
                    { label: "AND MORE", dot: "bg-[#34d399]", active: false },
                  ].map((s, i) => (
                    <div key={i} className={`flex items-center gap-2 rounded-xl p-2 transition-colors ${s.active ? "bg-black text-white" : "hover:bg-black/5"}`}>
                      <div className={`h-8 w-5 shrink-0 rounded-lg ${s.active ? "bg-white/10" : "bg-black/5"} flex items-center justify-center`}>
                        <div className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                      </div>
                      <span className={`text-[8px] font-bold ${s.active ? "text-white/80" : "text-black/40"}`}>{s.label}</span>
                    </div>
                  ))}
                </div>
                {/* Canvas area */}
                <div className="flex flex-1 items-center justify-center bg-[#F0EFEC] p-4">
                  <div className="relative h-[260px] w-[130px] overflow-hidden rounded-[22px] border-[6px] border-black bg-black shadow-xl">
                    <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, #1a1a2e, #16213e, #0f3460)" }} />
                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 px-2 text-center">
                      <div className="text-[6px] font-black uppercase tracking-widest text-white/50 mb-1">MEET YOUR APP</div>
                      <div className="text-[11px] font-black leading-tight text-white">Screenshots that convert.</div>
                      <div className="mt-2 h-1 w-12 rounded-full bg-white/20" />
                    </div>
                    <div className="absolute inset-x-0 top-0 flex justify-center pt-1">
                      <div className="h-3 w-10 rounded-full bg-black" />
                    </div>
                  </div>
                </div>
                {/* Inspector */}
                <div className="w-44 shrink-0 border-l border-black/[0.07] p-3 space-y-2.5">
                  <div className="text-[9px] font-black uppercase tracking-widest text-black/30">Slide Settings</div>
                  {[
                    { l: "Layout", v: "Hero" },
                    { l: "Theme", v: "Midnight" },
                    { l: "Label", v: "MEET YOUR APP" },
                  ].map((f) => (
                    <div key={f.l}>
                      <div className="mb-0.5 text-[8px] text-black/35">{f.l}</div>
                      <div className="rounded-lg border border-black/8 bg-black/[0.03] px-2 py-1 text-[9px] font-medium text-black/60">{f.v}</div>
                    </div>
                  ))}
                  <div className="pt-1">
                    <div className="mb-0.5 text-[8px] text-black/35">Gradient</div>
                    <div className="flex gap-1">
                      {["#a3e635", "#818cf8", "#fb923c", "#f472b6"].map(c => (
                        <div key={c} className="h-5 w-5 rounded-full border-2 border-white shadow-sm cursor-pointer" style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Left floating phone */}
            <div className="float-1 absolute left-0 top-16 w-[100px] overflow-hidden rounded-[24px] border-[5px] border-black shadow-xl shadow-black/20">
              <div className="h-[170px] w-full" style={{ background: "linear-gradient(160deg, #a3e635, #34d399)" }}>
                <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center">
                  <div className="text-[5px] font-black uppercase tracking-widest text-black/50">FEATURE 01</div>
                  <div className="text-[8px] font-black leading-tight text-black">Track your progress daily.</div>
                </div>
              </div>
            </div>

            {/* Right floating phone */}
            <div className="float-2 absolute right-0 top-10 w-[100px] overflow-hidden rounded-[24px] border-[5px] border-black shadow-xl shadow-black/20">
              <div className="h-[170px] w-full" style={{ background: "linear-gradient(160deg, #818cf8, #f472b6)" }}>
                <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center">
                  <div className="text-[5px] font-black uppercase tracking-widest text-white/60">FEATURE 02</div>
                  <div className="text-[8px] font-black leading-tight text-white">AI picks the perfect theme.</div>
                </div>
              </div>
            </div>

            {/* Bottom stat pills */}
            <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 gap-3">
              {[
                { label: "Themes", value: "10", color: "bg-[#a3e635] text-black" },
                { label: "Layouts", value: "7", color: "bg-black text-white" },
                { label: "Sizes exported", value: "∞", color: "bg-[#818cf8] text-white" },
              ].map((s) => (
                <div key={s.label} className={`flex flex-col items-center rounded-2xl px-5 py-3 ${s.color} shadow-lg`}>
                  <span className="text-2xl font-black leading-none">{s.value}</span>
                  <span className="mt-0.5 text-[10px] font-semibold opacity-70">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="mt-16">
        <MarqueeTrack items={marqueeItems} />
      </div>

      {/* Before / After */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-black/50">
              <Sparkles className="h-3.5 w-3.5 text-[#a3e635]" /> See the difference
            </div>
            <h2 className="text-4xl font-black tracking-tight md:text-5xl">
              From dull screenshot
              <br />
              <span style={{ background: "linear-gradient(135deg, #818cf8, #f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                to store-ready slide.
              </span>
            </h2>
            <p className="mt-4 max-w-md text-base text-black/45">
              Drag the handle to see exactly what ScreenCraft transforms a plain screenshot into.
            </p>
          </div>
          <BeforeAfterSlider />
        </div>
      </section>

      {/* Bento Features */}
      <section className="py-24" id="features">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-black/50">
              <Layers className="h-3.5 w-3.5" /> Features
            </div>
            <h2 className="text-4xl font-black tracking-tight md:text-5xl">
              Everything in one
              <br />
              <span style={{ background: "linear-gradient(135deg, #a3e635, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                powerful editor.
              </span>
            </h2>
          </div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {/* Large card */}
            <div className="relative col-span-1 overflow-hidden rounded-3xl border border-black/10 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-3">
              <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-30 blur-3xl" style={{ background: "#a3e635" }} />
              <div className="relative">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl text-black" style={{ background: "#a3e635" }}>
                  <Zap className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-black">Live full-resolution preview</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/50">The canvas renders at the true export size. No guessing — what you see is exactly what you export.</p>
                {/* Mini preview */}
                <div className="mt-6 flex gap-2">
                  {["1290×2796", "1242×2208", "1024×500"].map((s) => (
                    <div key={s} className="rounded-lg border border-black/8 bg-black/[0.03] px-2.5 py-1.5 text-[10px] font-semibold text-black/50">{s}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Small card */}
            <div className="relative col-span-1 overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-2">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white" style={{ background: "#818cf8" }}>
                <Download className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-black">One-click export</h3>
              <p className="mt-1.5 text-sm text-black/50">ZIP with every Apple & Google required size.</p>
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-black/8 bg-black/[0.03] p-3">
                <Download className="h-4 w-4 text-black/30" />
                <span className="text-xs font-semibold text-black/40">export-bundle.zip · 24 files</span>
              </div>
            </div>

            {/* Tiny card */}
            <div className="relative col-span-1 overflow-hidden rounded-3xl border border-black/10 p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-1" style={{ background: "#0f0f0f" }}>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "#fb923c" }}>
                <Layout className="h-4 w-4 text-white" />
              </div>
              <div className="text-4xl font-black text-white">7</div>
              <div className="mt-1 text-xs font-semibold text-white/50">slide layouts</div>
            </div>

            {/* Wide card */}
            <div className="relative col-span-1 overflow-hidden rounded-3xl border border-black/10 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-2">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white" style={{ background: "#34d399" }}>
                <Globe className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-black">Multi-locale translate</h3>
              <p className="mt-1.5 text-sm text-black/50">AI translates all text into any language instantly.</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {["EN", "DE", "JA", "FR", "PT", "ES", "+40"].map(l => (
                  <div key={l} className="rounded-full border border-black/10 px-2.5 py-0.5 text-[10px] font-bold text-black/50">{l}</div>
                ))}
              </div>
            </div>

            {/* Theme showcase card */}
            <div className="relative col-span-1 overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-3">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white" style={{ background: "#f472b6" }}>
                <Palette className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-black">10 premium themes</h3>
              <p className="mt-1.5 text-sm text-black/50">Switch visual tone instantly — dark, light, editorial, neon, and more.</p>
              <div className="mt-4 flex gap-2">
                {[
                  { name: "Dark Bold", from: "#1a1a2e", to: "#16213e" },
                  { name: "Ocean", from: "#0077b6", to: "#48cae4" },
                  { name: "Forest", from: "#1b4332", to: "#40916c" },
                  { name: "Sunset", from: "#f4a261", to: "#e76f51" },
                  { name: "Neon", from: "#10002b", to: "#9d4edd" },
                ].map(t => (
                  <div key={t.name} className="group relative flex-1 overflow-hidden rounded-xl" style={{ height: 60 }}>
                    <div className="absolute inset-0 rounded-xl" style={{ background: `linear-gradient(160deg, ${t.from}, ${t.to})` }} />
                    <div className="absolute inset-0 flex items-end p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[8px] font-bold text-white/80">{t.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Undo card */}
            <div className="group relative col-span-1 overflow-hidden rounded-3xl border border-black/10 p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 md:col-span-1" style={{ background: "#60a5fa" }}>
              <RotateCcw className="h-10 w-10 text-white mb-3 transition-transform duration-700 group-hover:rotate-[-360deg]" style={{ transitionTimingFunction: "cubic-bezier(0.4,0,0.2,1)" }} />
              <div className="text-3xl font-black text-white">50</div>
              <div className="mt-0.5 text-xs font-semibold text-white/80">undo steps</div>
            </div>
          </div>
        </div>
      </section>

      {/* Devices strip */}
      <section className="py-16 border-y border-black/[0.06] bg-white" id="devices">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <div className="mb-2 text-xs font-bold uppercase tracking-widest text-black/30">Supported Devices</div>
            <h2 className="text-2xl font-black">All stores. All sizes. One export.</h2>
          </div>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
            {[
              { icon: <Smartphone className="h-6 w-6" />, name: "iPhone", sub: "App Store", bg: "#0f0f0f", fg: "white" },
              { icon: <Tablet className="h-6 w-6" />, name: "iPad", sub: "App Store", bg: "#F0EFEC", fg: "black" },
              { icon: <Smartphone className="h-6 w-6" />, name: "Android Phone", sub: "Google Play", bg: "#a3e635", fg: "black" },
              { icon: <Tablet className="h-6 w-6" />, name: 'Android 7"', sub: "Google Play", bg: "#F0EFEC", fg: "black" },
              { icon: <Tablet className="h-6 w-6" />, name: 'Android 10"', sub: "Google Play", bg: "#F0EFEC", fg: "black" },
              { icon: <Layout className="h-6 w-6" />, name: "Feature Graphic", sub: "1024×500", bg: "#818cf8", fg: "white" },
            ].map((d) => (
              <div key={d.name} className="flex flex-col items-center justify-center rounded-2xl p-5 text-center transition-all hover:scale-105"
                style={{ background: d.bg, color: d.fg }}>
                <div style={{ opacity: 0.7 }}>{d.icon}</div>
                <div className="mt-2 text-xs font-bold">{d.name}</div>
                <div className="mt-0.5 text-[10px]" style={{ opacity: 0.5 }}>{d.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24" id="pricing">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-black/50">
              <Star className="h-3.5 w-3.5" /> Pricing
            </div>
            <h2 className="text-4xl font-black tracking-tight md:text-5xl">Simple pricing,<br />serious results.</h2>
          </div>

          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5 md:grid-cols-2">
            {/* Free */}
            <div className="flex flex-col rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
              <div className="text-xs font-black uppercase tracking-widest text-black/30">Free</div>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-6xl font-black text-black">$0</span>
                <span className="mb-2 text-black/40 text-sm">/ forever</span>
              </div>
              <p className="mt-2 text-sm text-black/50">No credit card. No sign-up. Start right now.</p>
              <Link href="/editor" className="mt-6 flex items-center justify-center gap-2 rounded-2xl border-2 border-black/15 px-5 py-3.5 text-sm font-bold transition-all hover:border-black/40 hover:bg-black/5">
                Start for free
              </Link>
              <div className="mt-8 space-y-3">
                {["2 themes", "iPhone + Android Phone", "All 7 slide layouts", "Unlimited slides", "Drag-and-drop screenshots", "Export PNG zip", "50-step undo", "Auto-save"].map(f => (
                  <div key={f} className="flex items-center gap-3 text-sm text-black/60">
                    <Check className="h-4 w-4 shrink-0 text-[#a3e635]" /> {f}
                  </div>
                ))}
                {["Premium themes", "iPad & tablets", "AI suggestions"].map(f => (
                  <div key={f} className="flex items-center gap-3 text-sm text-black/25 line-through">
                    <X className="h-4 w-4 shrink-0 text-black/15" /> {f}
                  </div>
                ))}
              </div>
            </div>

            {/* Pro */}
            <div className="relative flex flex-col overflow-hidden rounded-3xl p-8" style={{ background: "#0f0f0f" }}>
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-20 blur-3xl" style={{ background: "#a3e635" }} />
              <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full opacity-20 blur-3xl" style={{ background: "#818cf8" }} />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black uppercase tracking-widest text-white/40">Pro</div>
                  <span className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black text-black" style={{ background: "#a3e635" }}>
                    <Crown className="h-2.5 w-2.5" /> POPULAR
                  </span>
                </div>
                <div className="mt-2 flex items-end gap-1">
                  <span className="text-6xl font-black text-white">$12</span>
                  <span className="mb-2 text-sm text-white/40">/ month</span>
                </div>
                <p className="mt-0.5 text-xs text-white/30">or $99/year — save 31%</p>
                <p className="mt-3 text-sm text-white/50">Everything in Free, plus all pro features.</p>
                <button
                  onClick={() => setUpgradeOpen(true)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black text-black transition-all hover:opacity-90 active:scale-95"
                  style={{ background: "#a3e635" }}
                >
                  <Crown className="h-4 w-4" /> Get Pro
                </button>
                <div className="mt-8 space-y-3">
                  {[
                    "Everything in Free",
                    "10 themes (8 premium)",
                    "All 6 device types",
                    "Feature Graphic banner",
                    "✨ AI headline suggestions",
                    "Multi-locale auto-translate",
                    "Cloud project sync",
                    "Priority support",
                  ].map(f => (
                    <div key={f} className="flex items-center gap-3 text-sm text-white/70">
                      <Check className="h-4 w-4 shrink-0 text-[#a3e635]" /> {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-t border-black/[0.06]" id="how-it-works">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-black/50">
              <Zap className="h-3.5 w-3.5" /> How it works
            </div>
            <h2 className="text-4xl font-black tracking-tight md:text-5xl">From upload<br />to published.</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              { n: "01", title: "Upload a screenshot", desc: "Drop any app screenshot. AI analyzes your UI and picks the perfect theme, copy, and layout.", color: "#a3e635", text: "black" },
              { n: "02", title: "AI builds your deck", desc: "5 slides generated instantly with headlines, layouts, and theme matched to your app's style.", color: "#818cf8", text: "white" },
              { n: "03", title: "Edit & customize", desc: "Drag device frames, edit headlines, swap themes, add stickers — full creative control in the browser.", color: "#fb923c", text: "white" },
              { n: "04", title: "Export everything", desc: "One click exports every required size for App Store and Google Play as a ready-to-upload zip.", color: "#0f0f0f", text: "white" },
            ].map((step) => (
              <div key={step.n} className="relative flex flex-col overflow-hidden rounded-3xl p-7 transition-all hover:-translate-y-1 hover:shadow-lg" style={{ background: step.color, color: step.text }}>
                <div className="mb-auto">
                  <div className="text-5xl font-black opacity-20">{step.n}</div>
                  <h3 className="mt-3 text-lg font-black" style={{ color: step.text }}>{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: step.text === "white" ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)" }}>{step.desc}</p>
                </div>
                <div className="mt-6 flex items-center gap-1 text-xs font-bold opacity-60">
                  Step {step.n} <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[20%] top-1/2 h-[400px] w-[400px] -translate-y-1/2 rounded-full opacity-25 blur-[100px]" style={{ background: "#a3e635" }} />
          <div className="absolute right-[20%] top-1/2 h-[400px] w-[400px] -translate-y-1/2 rounded-full opacity-20 blur-[100px]" style={{ background: "#818cf8" }} />
        </div>
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-black/50 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#a3e635]" />
            Free forever · No sign-up needed
          </div>
          <h2 className="text-5xl font-black leading-tight tracking-tight md:text-7xl">
            Ship screenshots
            <br />
            <span style={{ background: "linear-gradient(135deg, #a3e635, #34d399, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              that actually sell.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg text-black/50">
            Join thousands of indie developers creating beautiful app screenshots without a design team.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2.5 rounded-2xl bg-black px-8 py-4 text-base font-bold text-white shadow-xl transition-all hover:bg-black/80 active:scale-95"
            >
              <Sparkles className="h-4 w-4" /> Upload & AI-Generate
            </button>
            <Link href="/editor" className="flex items-center gap-2.5 rounded-2xl border-2 border-black/15 bg-white px-8 py-4 text-base font-bold text-black shadow-sm transition-all hover:border-black/30 active:scale-95">
              Open Editor Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/8 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-6 md:flex-row md:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-black">
              <Smartphone className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-black text-black">ScreenCraft</span>
          </div>
          <p className="text-sm text-black/30">Browser-based App Store &amp; Google Play screenshot editor.</p>
          <Link href="/editor" className="rounded-xl bg-black px-4 py-2 text-sm font-bold text-white transition-all hover:bg-black/80">
            Open Editor →
          </Link>
        </div>
      </footer>
    </div>
  );
}
