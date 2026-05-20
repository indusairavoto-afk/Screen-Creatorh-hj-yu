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
} from "lucide-react";
import { UpgradeModal } from "@/components/upgrade-modal";
import * as React from "react";

export default function HomePage() {
  const [upgradeOpen, setUpgradeOpen] = React.useState(false);
  const [, navigate] = useLocation();
  const [dragActive, setDragActive] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [analyzeError, setAnalyzeError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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

  return (
    <div className="min-h-screen bg-white text-black">
      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {/* Navbar */}
      <nav className="fixed top-0 z-50 w-full border-b border-black/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black">
              <Smartphone className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-black">ScreenCraft</span>
          </div>
          <div className="hidden items-center gap-8 text-sm text-black/50 md:flex">
            <a href="#features" className="transition-colors hover:text-black">Features</a>
            <a href="#pricing" className="transition-colors hover:text-black">Pricing</a>
            <a href="#how-it-works" className="transition-colors hover:text-black">How it works</a>
          </div>
          <Link
            href="/editor"
            className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-black/80 active:scale-95"
          >
            Open Editor <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-24">
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/5 px-4 py-1.5 text-xs font-medium text-black/60">
              <Zap className="h-3.5 w-3.5" />
              Export to App Store &amp; Google Play in one click
            </div>

            <h1 className="max-w-4xl text-5xl font-extrabold leading-[1.08] tracking-tight text-black md:text-7xl">
              Screenshots that{" "}
              <span className="underline decoration-black/20 underline-offset-4">
                sell your app.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-black/50 md:text-xl">
              Design advertisement-style App Store and Google Play screenshots in
              your browser. Export at every required resolution with one click.
            </p>

            {/* AI Drop Zone */}
            <div className="mt-10 w-full max-w-xl">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInput}
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => !analyzing && fileInputRef.current?.click()}
                onKeyDown={(e) => e.key === "Enter" && !analyzing && fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragActive(false); }}
                onDrop={handleDrop}
                className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
                  dragActive
                    ? "border-black bg-black/5 scale-[1.01]"
                    : "border-black/20 bg-black/[0.02] hover:border-black/50 hover:bg-black/[0.04]"
                }`}
              >
                {analyzing ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative flex h-14 w-14 items-center justify-center mx-auto">
                      <div className="absolute inset-0 animate-ping rounded-full bg-black/10" />
                      <div className="h-10 w-10 animate-spin rounded-full border-2 border-black border-t-transparent" />
                    </div>
                    <div className="text-base font-semibold text-black">AI is analyzing your app…</div>
                    <div className="text-sm text-black/40">Detecting theme, copy &amp; features</div>
                  </div>
                ) : (
                  <>
                    <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-black/5 transition-colors group-hover:bg-black/10 ${dragActive ? "bg-black/10" : ""}`}>
                      <Sparkles className={`h-7 w-7 transition-colors ${dragActive ? "text-black" : "text-black/40 group-hover:text-black/70"}`} />
                    </div>
                    <div className="text-base font-semibold text-black/80 group-hover:text-black transition-colors">
                      Drop your app screenshot for instant AI setup
                    </div>
                    <div className="mt-1.5 text-sm text-black/40">
                      AI picks your theme, writes headlines &amp; adds feature badges — then opens the editor ready to go
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all group-hover:bg-black/80">
                      <Upload className="h-4 w-4" /> Upload screenshot
                    </div>
                    {analyzeError && (
                      <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600">{analyzeError}</div>
                    )}
                  </>
                )}
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-black/30">
                <span>or</span>
                <Link href="/editor" className="text-black/50 underline underline-offset-2 hover:text-black transition-colors">
                  start from blank canvas
                </Link>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-black/40">
              {["No signup required", "Runs in browser", "Export as PNG zip"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-black/30" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Editor preview mockup */}
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl shadow-black/10">
              {/* Fake browser chrome */}
              <div className="flex items-center gap-2 border-b border-black/10 bg-black/[0.03] px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-black/20" />
                  <div className="h-3 w-3 rounded-full bg-black/20" />
                  <div className="h-3 w-3 rounded-full bg-black/20" />
                </div>
                <div className="mx-auto flex items-center gap-2 rounded-md bg-black/5 px-3 py-1 text-xs text-black/40">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  screencraft.app/editor
                </div>
              </div>
              {/* Editor mockup content */}
              <div className="flex h-[420px] overflow-hidden">
                {/* Left sidebar */}
                <div className="w-52 shrink-0 border-r border-black/[0.08] bg-black/[0.02]">
                  <div className="border-b border-black/[0.08] p-3">
                    <div className="text-xs font-semibold text-black/60">Slides</div>
                    <div className="text-[10px] text-black/30">5 slides · drag to reorder</div>
                  </div>
                  <div className="space-y-1.5 p-2">
                    {[
                      { label: "MEET YOUR APP", bg: "bg-black", active: true },
                      { label: "FEATURE 01", bg: "bg-black/70", active: false },
                      { label: "FEATURE 02", bg: "bg-black/60", active: false },
                      { label: "FEATURE 03", bg: "bg-black/50", active: false },
                      { label: "AND MORE", bg: "bg-black/40", active: false },
                    ].map((s, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-2 rounded-lg p-2 ${s.active ? "bg-black/10 ring-1 ring-black/20" : "bg-black/[0.03] hover:bg-black/[0.05]"}`}
                      >
                        <div className={`h-10 w-7 shrink-0 rounded ${s.bg} flex items-center justify-center`}>
                          <Smartphone className="h-3 w-3 text-white/70" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[9px] font-semibold text-black/50">{s.label}</div>
                          <div className="mt-0.5 h-1.5 w-12 rounded-full bg-black/10" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Main canvas */}
                <div className="flex flex-1 items-center justify-center bg-black/[0.03] p-8">
                  <div className="relative flex h-full max-h-80 items-center justify-center">
                    <div className="relative h-72 w-40 overflow-hidden rounded-2xl bg-black shadow-xl">
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                        <div className="text-[7px] font-bold uppercase tracking-widest text-white/60">MEET YOUR APP</div>
                        <div className="mt-1.5 text-[15px] font-extrabold leading-tight text-white">Sell one idea per slide.</div>
                        <div className="mt-3 h-24 w-14 overflow-hidden rounded-lg border border-white/20 bg-white/10">
                          <div className="h-full w-full bg-gradient-to-b from-white/10 to-transparent" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right inspector */}
                <div className="w-56 shrink-0 border-l border-black/[0.08] bg-black/[0.02]">
                  <div className="border-b border-black/[0.08] p-3">
                    <div className="text-xs font-semibold text-black/60">Slide settings</div>
                    <div className="text-[10px] text-black/30">Hero · Headline above device</div>
                  </div>
                  <div className="space-y-3 p-3">
                    {[
                      { label: "Layout", value: "Hero" },
                      { label: "Label", value: "MEET YOUR APP" },
                    ].map((f) => (
                      <div key={f.label}>
                        <div className="mb-1 text-[10px] text-black/40">{f.label}</div>
                        <div className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-xs text-black/60">{f.value}</div>
                      </div>
                    ))}
                    <div>
                      <div className="mb-1 text-[10px] text-black/40">Headline</div>
                      <div className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-xs leading-relaxed text-black/60">Sell one<br />idea per slide.</div>
                    </div>
                    <div>
                      <div className="mb-1 text-[10px] text-black/40">Screenshot</div>
                      <div className="flex items-center gap-2 rounded-md border border-dashed border-black/20 px-2.5 py-2 text-[10px] text-black/30">
                        <Upload className="h-3 w-3" /> Drop image here
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Toolbar strip */}
              <div className="flex items-center gap-2 border-t border-black/[0.08] bg-black/[0.02] px-4 py-2.5">
                <div className="rounded-md bg-black/5 px-2.5 py-1 text-[10px] font-semibold text-black/50">My App</div>
                <div className="h-3 w-px bg-black/15" />
                <div className="flex gap-1">
                  {["iOS", "Android"].map((p) => (
                    <div key={p} className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${p === "iOS" ? "bg-black text-white" : "bg-black/5 text-black/40"}`}>{p}</div>
                  ))}
                </div>
                <div className="rounded-md border border-black/10 bg-white px-2 py-1 text-[10px] text-black/50">iPhone</div>
                <div className="ml-auto flex items-center gap-1.5 rounded-lg bg-black px-3 py-1.5 text-[10px] font-bold text-white">
                  <Download className="h-3 w-3" /> Export bundle
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported devices */}
      <section className="py-20 border-t border-black/[0.06]" id="devices">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-black/40">Devices</div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black md:text-4xl">All stores, all sizes, covered.</h2>
            <p className="mt-3 max-w-xl text-black/50">
              Every device Apple and Google require. Switch between them in the toolbar — each has its own independent slide deck.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { icon: <Smartphone className="h-7 w-7" />, name: "iPhone", sub: "Apple App Store" },
              { icon: <Tablet className="h-7 w-7" />, name: "iPad", sub: "Apple App Store" },
              { icon: <Smartphone className="h-7 w-7" />, name: "Android Phone", sub: "Google Play" },
              { icon: <Tablet className="h-7 w-7" />, name: 'Android 7"', sub: "Google Play" },
              { icon: <Tablet className="h-7 w-7" />, name: 'Android 10"', sub: "Google Play" },
              { icon: <Layout className="h-7 w-7" />, name: "Feature Graphic", sub: "1024×500 banner" },
            ].map((d) => (
              <div key={d.name} className="flex flex-col items-center rounded-2xl border border-black/10 bg-black/[0.02] p-5 text-center transition-all hover:border-black/20 hover:bg-black/[0.04]">
                <div className="text-black/50">{d.icon}</div>
                <div className="mt-3 text-sm font-semibold text-black">{d.name}</div>
                <div className="mt-1 text-[11px] text-black/40">{d.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-black/[0.06] bg-black/[0.02]" id="features">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-black/40">Features</div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black md:text-4xl">Everything you need to ship.</h2>
            <p className="mt-3 max-w-xl text-black/50">Built for indie developers who need great screenshots without a design team.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: <Zap className="h-5 w-5" />, title: "Live preview at full resolution", desc: "The canvas renders at the true export size, scaled to fit your screen. No guessing — what you see is what you export." },
              { icon: <Download className="h-5 w-5" />, title: "Bulk export in one click", desc: "Hit Export bundle and get a zip with every Apple and Google required resolution for the selected device." },
              { icon: <Upload className="h-5 w-5" />, title: "Drag-and-drop screenshots", desc: "Drop PNG or JPEG files directly onto slides. Uploaded screenshots are saved to disk and git-trackable." },
              { icon: <Layout className="h-5 w-5" />, title: "7 slide layouts", desc: "Hero, device-bottom, device-top, two-devices, no-device, split-landscape, and feature-graphic. Mix them for visual rhythm." },
              { icon: <Palette className="h-5 w-5" />, title: "10 built-in themes", desc: "Clean Light, Dark Bold, Warm Editorial, Ocean Fresh, Midnight, and more. Switch themes instantly to preview the vibe." },
              { icon: <Globe className="h-5 w-5" />, title: "Multi-locale support", desc: "Add multiple language locales. The export bundles all locales × all required sizes automatically." },
              { icon: <RotateCcw className="h-5 w-5" />, title: "Undo / redo everywhere", desc: "Full history with Cmd+Z and Shift+Cmd+Z. 50-step undo buffer so you can freely experiment." },
              { icon: <Smartphone className="h-5 w-5" />, title: "iOS & Android side-by-side", desc: "Separate slide decks for each platform. Switch with a tab click — each deck is independently editable." },
              { icon: <CheckCircle className="h-5 w-5" />, title: "Auto-saves your work", desc: "Your project auto-saves to localStorage every 600ms and syncs with the server. Resume from any machine." },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-black/[0.08] bg-white p-6 transition-all hover:border-black/20 hover:shadow-sm">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-black/60">
                  {f.icon}
                </div>
                <h3 className="mt-4 font-semibold text-black">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/50">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 border-t border-black/[0.06]" id="pricing">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-black/40">Pricing</div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black md:text-4xl">Simple, transparent pricing.</h2>
            <p className="mt-3 max-w-xl text-black/50">
              Start free forever. Upgrade when you need more power.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
            {/* Free */}
            <div className="flex flex-col rounded-2xl border border-black/10 bg-white p-8">
              <div className="mb-1 text-xs font-bold uppercase tracking-widest text-black/40">Free</div>
              <div className="mt-1 flex items-end gap-1">
                <span className="text-5xl font-extrabold text-black">$0</span>
                <span className="mb-1.5 text-black/40">/ forever</span>
              </div>
              <p className="mt-3 text-sm text-black/50">Everything you need to get started. No credit card required.</p>
              <Link
                href="/editor"
                className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-black/20 px-5 py-3 text-sm font-bold text-black transition-all hover:border-black/40 hover:bg-black/5"
              >
                Start for free
              </Link>
              <ul className="mt-8 space-y-3">
                {[
                  "2 themes — Clean Light & Dark Bold",
                  "iPhone + Android Phone",
                  "All 7 slide layouts",
                  "Unlimited slides per device",
                  "Drag-and-drop screenshots",
                  "Export PNG zip (all sizes)",
                  "Undo / redo (50 steps)",
                  "Auto-save to disk",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-black/60">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-black/30" />
                    {f}
                  </li>
                ))}
                {[
                  "Premium themes",
                  "iPad & Android tablets",
                  "AI headline suggestions",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-black/25 line-through">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-black/15" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro */}
            <div className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-black bg-black p-8">
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-widest text-white/60">Pro</div>
                  <span className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white/80">
                    <Crown className="h-2.5 w-2.5" />
                    Most popular
                  </span>
                </div>
                <div className="mt-1 flex items-end gap-1">
                  <span className="text-5xl font-extrabold text-white">$12</span>
                  <span className="mb-1.5 text-white/40">/ month</span>
                </div>
                <p className="mt-1 text-xs text-white/40">or $99/year — save 31%</p>
                <p className="mt-3 text-sm text-white/60">Everything in Free, plus all premium features.</p>
                <button
                  onClick={() => setUpgradeOpen(true)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-black transition-all hover:bg-white/90 active:scale-95"
                >
                  <Crown className="h-4 w-4" />
                  Get Pro
                </button>
                <ul className="mt-8 space-y-3">
                  {[
                    "Everything in Free",
                    "10 themes (8 premium)",
                    "All 6 device types incl. iPad & tablets",
                    "Feature Graphic (1024×500 banner)",
                    "✨ AI headline suggestions",
                    "Multi-locale auto-translate",
                    "Cloud project sync",
                    "Priority support",
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-white/70">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-white/50" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t border-black/[0.06]" id="how-it-works">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-black/40">How it works</div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black md:text-4xl">From idea to published in minutes.</h2>
          </div>
          <div className="relative mx-auto mt-16 max-w-3xl">
            <div className="absolute left-[22px] top-8 h-[calc(100%-4rem)] w-px bg-gradient-to-b from-black/30 via-black/10 to-transparent md:left-1/2" />
            <div className="space-y-12">
              {[
                { n: "01", title: "Open the editor", desc: "No sign-up, no installation. Open in your browser and start immediately with a pre-built starter deck.", side: "right" },
                { n: "02", title: "Configure your app", desc: "Type your app name in the toolbar, pick a theme, then switch between iPhone and Android to work on each platform deck.", side: "left" },
                { n: "03", title: "Drop your screenshots", desc: "Drag your device capture PNGs into each slide. Edit the headline and label directly on the canvas — click to type.", side: "right" },
                { n: "04", title: "Export & upload", desc: "Click Export bundle. A zip downloads with every Apple and Google required size, organized by device and locale.", side: "left" },
              ].map((step, i) => (
                <div key={i} className={`relative flex items-start gap-6 ${step.side === "left" ? "md:flex-row-reverse md:text-right" : ""}`}>
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/20 bg-black text-sm font-bold text-white shadow-sm">
                    {step.n}
                  </div>
                  <div className={`rounded-2xl border border-black/10 bg-white p-6 shadow-sm md:w-[calc(50%-3rem)] ${step.side === "left" ? "md:mr-auto" : "md:ml-auto"}`}>
                    <h3 className="font-bold text-black">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-black/50">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t border-black/[0.06] bg-black py-24">
        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Your screenshots are one
            <br />
            <span className="text-white/60">
              click away.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/50">
            Free, runs in your browser, auto-saves your work. Start now — no account required.
          </p>
          <Link
            href="/editor"
            className="mt-10 inline-flex items-center gap-2.5 rounded-xl bg-white px-9 py-4 text-lg font-bold text-black shadow-xl transition-all hover:bg-white/90 active:scale-95"
          >
            Open the Editor <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-6 md:flex-row md:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black">
              <Smartphone className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-black">ScreenCraft</span>
          </div>
          <p className="text-sm text-black/30">
            Browser-based App Store &amp; Google Play screenshot editor.
          </p>
          <Link href="/editor" className="text-sm font-semibold text-black transition-colors hover:text-black/60">
            Open Editor →
          </Link>
        </div>
      </footer>
    </div>
  );
}
