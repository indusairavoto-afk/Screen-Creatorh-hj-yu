"use client";
import * as React from "react";
import ReactDOM from "react-dom";
import {
  AlertTriangle, Check, Cloud, Crosshair, Crown, Download,
  Image as ImageIcon, Languages, Loader2, Lock, Palette, RotateCcw, ScanSearch, Smile, Sparkles, Type, Trash2, ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  COMBINATIONS, DEVICE_LABEL, FONT_OPTIONS, LAYOUT_LABEL, PATTERN_LABEL, THEMES, TRANSLATE_LANGUAGES, supportsLandscape,
} from "@/lib/constants";
import { usePlan, isThemeFree, isDeviceFree } from "@/lib/plan";
import { detectPlatform } from "@/lib/defaults";
import { pickText, writeLocalized } from "@/lib/locale";
import type { Callout, Device, Orientation, PatternId, Slide, SlideLayout, Sticker, TextSticker, TextStickerShape, Theme, ThemeId } from "@/lib/types";
import { ScreenshotPicker } from "./screenshot-picker";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// ─── types ───────────────────────────────────────────────────────────────────

type Panel = "style" | "content" | "media" | "callouts" | "stickers" | "translate" | null;

type Props = {
  // device / export controls
  appName: string;
  setAppName: (v: string) => void;
  locale: string;
  setLocale: (v: string) => void;
  locales: string[];
  device: Device;
  setDevice: (v: Device) => void;
  orientation: Orientation;
  setOrientation: (v: Orientation) => void;
  onExport: () => void;
  onResetAll: () => void;
  onResetDevice: () => void;
  exporting: string | null;
  savedAt: number | null;
  saveError: string | null;
  busy: boolean;
  // slide editing (optional — toolbar works without a slide)
  slide: Slide | null;
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (v: ThemeId) => void;
  onSlideChange: (patch: Partial<Slide>) => void;
  calloutMode: boolean;
  setCalloutMode: (v: boolean) => void;
  selectedCalloutId: string | null;
  onSelectCallout: (id: string | null) => void;
  onDeleteCallout: (id: string) => void;
  onUpdateCallout: (c: Callout) => void;
  onAddSticker: (emoji: string) => void;
  onAddTextSticker: () => void;
  selectedStickerId?: string | null;
  onUpdateSticker?: (s: Sticker) => void;
  fontFamily?: string;
  onFontChange: (v: string) => void;
  onTranslate: (langCode: string, langName: string) => Promise<void>;
  onLocaleAdd: (code: string) => void;
};

// ─── main component ───────────────────────────────────────────────────────────

export function Toolbar(props: Props) {
  const { isPro, showUpgrade } = usePlan();
  const platform = detectPlatform(props.device);
  const hasLandscape = supportsLandscape(props.device);
  const [openPanel, setOpenPanel] = React.useState<Panel>(null);
  const [resetOpen, setResetOpen] = React.useState(false);
  const barRef = React.useRef<HTMLDivElement>(null);

  const lastByPlatform = React.useRef<{ ios: Device; android: Device }>({
    ios: platform === "ios" ? props.device : "iphone",
    android: platform === "android" ? props.device : "android",
  });
  React.useEffect(() => { lastByPlatform.current[platform] = props.device; }, [platform, props.device]);

  // Close panel on outside click
  React.useEffect(() => {
    if (!openPanel) return;
    function onDown(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPanel(null);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openPanel]);

  function toggle(p: Panel) { setOpenPanel((cur) => (cur === p ? null : p)); }

  const showLocale = props.locales.length > 1;
  const deviceLabel = DEVICE_LABEL[props.device];
  const { slide } = props;

  return (
    <>
      {/* ── Floating pill bar ──────────────────────────────────────── */}
      <div className="pointer-events-none fixed bottom-5 left-0 right-0 z-50 flex justify-center">
        <div ref={barRef} className="pointer-events-auto relative">

          {/* ── Panel popover — floats above bar ───────────────────── */}
          {openPanel && slide && openPanel !== "translate" && (
            <Panel
              which={openPanel}
              slide={slide}
              locale={props.locale}
              theme={props.theme}
              themeId={props.themeId}
              setThemeId={props.setThemeId}
              onSlideChange={props.onSlideChange}
              calloutMode={props.calloutMode}
              setCalloutMode={props.setCalloutMode}
              selectedCalloutId={props.selectedCalloutId}
              onSelectCallout={props.onSelectCallout}
              onDeleteCallout={props.onDeleteCallout}
              onUpdateCallout={props.onUpdateCallout}
              onAddSticker={props.onAddSticker}
              onAddTextSticker={props.onAddTextSticker}
              selectedStickerId={props.selectedStickerId}
              onUpdateSticker={props.onUpdateSticker}
              fontFamily={props.fontFamily}
              onFontChange={props.onFontChange}
              appName={props.appName}
            />
          )}
          {openPanel === "translate" && (
            <TranslatePanel
              onTranslate={props.onTranslate}
              onLocaleAdd={props.onLocaleAdd}
              onClose={() => setOpenPanel(null)}
            />
          )}

          {/* ── Bottom pill ─────────────────────────────────────────── */}
          <div className="flex items-center gap-1 rounded-2xl border border-border/50 bg-card/90 px-2.5 py-1.5 shadow-2xl shadow-black/20 backdrop-blur-xl">

            {/* App name */}
            <Input
              value={props.appName}
              onChange={(e) => props.setAppName(e.target.value)}
              className="h-7 w-28 border-none bg-transparent text-[13px] font-semibold shadow-none focus-visible:bg-muted/50 focus-visible:ring-0"
              placeholder="App name"
              aria-label="App name"
              disabled={props.busy}
            />

            <Pip />

            {/* Slide setting panels */}
            <PanelButton icon={<Palette className="h-3.5 w-3.5" />} label="Style"    active={openPanel === "style"}    disabled={!slide} onClick={() => toggle("style")} />
            <PanelButton icon={<Type className="h-3.5 w-3.5" />}    label="Content"  active={openPanel === "content"}  disabled={!slide} onClick={() => toggle("content")} />
            <PanelButton icon={<ImageIcon className="h-3.5 w-3.5" />} label="Media"  active={openPanel === "media"}    disabled={!slide} onClick={() => toggle("media")} />
            <PanelButton icon={<ScanSearch className="h-3.5 w-3.5" />} label="Callouts" active={openPanel === "callouts" || props.calloutMode} disabled={!slide} onClick={() => toggle("callouts")} accent={props.calloutMode} />
            <PanelButton icon={<Smile className="h-3.5 w-3.5" />} label="Stickers" active={openPanel === "stickers"} disabled={!slide} onClick={() => toggle("stickers")} />
            <PanelButton icon={<Languages className="h-3.5 w-3.5" />} label="Translate" active={openPanel === "translate"} onClick={() => toggle("translate")} />

            <Pip />

            {/* Platform + device */}
            <Tabs value={platform} onValueChange={(p) => {
              if (props.busy) return;
              props.setDevice(p === "ios" ? lastByPlatform.current.ios : lastByPlatform.current.android);
            }}>
              <TabsList className="h-7 p-0.5">
                <TabsTrigger value="ios" className="h-6 px-2.5 text-[11px]" disabled={props.busy}>iOS</TabsTrigger>
                <TabsTrigger value="android" className="h-6 px-2.5 text-[11px]" disabled={props.busy}>Android</TabsTrigger>
              </TabsList>
            </Tabs>

            <Select
              value={props.device}
              onValueChange={(v) => {
                const dev = v as Device;
                if (!isPro && !isDeviceFree(dev)) {
                  showUpgrade("Advanced devices");
                  return;
                }
                props.setDevice(dev);
              }}
              disabled={props.busy}
            >
              <SelectTrigger className="h-7 w-36 border-none bg-transparent text-[11px] shadow-none focus:ring-0">
                <SelectValue>{deviceLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {platform === "ios" ? (
                  <>
                    <SelectItem value="iphone">{DEVICE_LABEL.iphone}</SelectItem>
                    <SelectItem value="ipad">
                      {DEVICE_LABEL.ipad}{!isPro && " 🔒"}
                    </SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="android">{DEVICE_LABEL.android}</SelectItem>
                    <SelectItem value="android-7">{DEVICE_LABEL["android-7"]}{!isPro && " 🔒"}</SelectItem>
                    <SelectItem value="android-10">{DEVICE_LABEL["android-10"]}{!isPro && " 🔒"}</SelectItem>
                    <SelectItem value="feature-graphic">{DEVICE_LABEL["feature-graphic"]}{!isPro && " 🔒"}</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            {hasLandscape && (
              <Select value={props.orientation} onValueChange={(v) => props.setOrientation(v as Orientation)} disabled={props.busy}>
                <SelectTrigger className="h-7 w-24 border-none bg-transparent text-[11px] shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            )}

            {showLocale && (
              <Select value={props.locale} onValueChange={props.setLocale} disabled={props.busy}>
                <SelectTrigger className="h-7 w-16 border-none bg-transparent text-[11px] shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {props.locales.map((l) => (
                    <SelectItem key={l} value={l}>{l.toUpperCase()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Pip />

            {/* Actions */}
            <SaveStatus savedAt={props.savedAt} saveError={props.saveError} />
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setResetOpen(true)} title="Reset" disabled={props.busy}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button onClick={props.onExport} disabled={!!props.exporting || props.busy} size="sm" className="h-7 gap-1.5 rounded-xl px-3 text-[11px] font-semibold">
              <Download className="h-3 w-3" />
              {props.exporting ? "Exporting…" : "Export"}
            </Button>

            <Pip />
            <PlanStatus />
          </div>
        </div>
      </div>

      {/* Reset dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset to defaults?</DialogTitle>
            <DialogDescription>
              Choose whether to reset just <span className="font-medium">{deviceLabel}</span> or every device. Your edits will be lost.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button variant="outline" size="sm" onClick={() => { setResetOpen(false); props.onResetDevice(); }}>
              Reset {deviceLabel} only
            </Button>
            <Button variant="destructive" size="sm" onClick={() => { setResetOpen(false); props.onResetAll(); }}>
              Reset all devices
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── TranslatePanel ───────────────────────────────────────────────────────────

function TranslatePanel({
  onTranslate,
  onLocaleAdd,
  onClose,
}: {
  onTranslate: (code: string, name: string) => Promise<void>;
  onLocaleAdd: (code: string) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = React.useState<string | null>(null);
  const [translating, setTranslating] = React.useState(false);
  const [done, setDone] = React.useState<string | null>(null);

  async function handleTranslate() {
    if (!selected) return;
    const lang = TRANSLATE_LANGUAGES.find((l) => l.code === selected);
    if (!lang) return;
    setTranslating(true);
    setDone(null);
    try {
      await onTranslate(lang.code, lang.name);
      onLocaleAdd(lang.code);
      setDone(lang.name);
      onClose();
    } catch {
      /* errors toasted in parent */
    } finally {
      setTranslating(false);
    }
  }

  return (
    <div className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-96 max-h-[75vh] overflow-y-auto rounded-2xl border border-border/50 bg-card/95 shadow-2xl shadow-black/25 backdrop-blur-xl">
      <div className="space-y-3 p-4">
        <PanelTitle>Quick Translate</PanelTitle>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Translate all slide headlines &amp; labels into another language. Adds a new locale you can switch between.
        </p>

        <div className="grid grid-cols-2 gap-1.5">
          {TRANSLATE_LANGUAGES.map((lang) => {
            const active = selected === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                disabled={translating}
                onClick={() => setSelected(lang.code)}
                className="flex flex-col rounded-xl border px-2.5 py-2 text-left transition-all"
                style={{
                  borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
                  backgroundColor: active ? "hsl(var(--primary) / 0.1)" : "hsl(var(--card))",
                }}
              >
                <span className="text-[13px] font-semibold leading-tight" style={{ color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>{lang.nativeName}</span>
                <span className="text-[10px] text-muted-foreground">{lang.name}</span>
              </button>
            );
          })}
        </div>

        <Button
          size="sm"
          className="w-full gap-2"
          disabled={!selected || translating}
          onClick={handleTranslate}
        >
          {translating ? (
            <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Translating all slides…</>
          ) : (
            <><Languages className="h-3.5 w-3.5" /> Translate all slides</>
          )}
        </Button>
        {done && (
          <p className="text-center text-[11px] text-emerald-600 font-semibold">✓ Translated to {done}!</p>
        )}
      </div>
    </div>
  );
}

// ─── Panel (floating card above bar) ─────────────────────────────────────────

const TEXT_BADGE_PRESETS = [
  { text: "NEW", bg: "#5B7CFA", color: "#fff" },
  { text: "50% OFF", bg: "#FF3B30", color: "#fff" },
  { text: "FREE →", bg: "#34C759", color: "#fff" },
  { text: "★ 4.9", bg: "#FF9F0A", color: "#fff" },
  { text: "#1 App", bg: "#1C1C1E", color: "#fff" },
  { text: "Beta", bg: "#8B5CF6", color: "#fff" },
  { text: "Try free", bg: "#0099FF", color: "#fff" },
  { text: "SALE", bg: "#FF2D55", color: "#fff" },
];

const STICKER_GRID = [
  { label: "Stars", items: ["⭐", "🌟", "✨", "💫", "⚡", "🔥", "💎", "🎯"] },
  { label: "Celebrate", items: ["🎉", "🎊", "🏆", "🥇", "💯", "✅", "🚀", "🆕"] },
  { label: "Hearts", items: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🤍", "💕"] },
  { label: "Vibes", items: ["😎", "🤩", "💪", "🙌", "👀", "🌈", "🌺", "🌸"] },
  { label: "Nature", items: ["🌙", "☀️", "❄️", "🌊", "🌿", "🦋", "🍎", "☕"] },
];

// ── Portal-based floating preview card ───────────────────────────────────────
// Renders at document.body so the panel's overflow:auto never clips it.

interface FloatingRect { top: number; left: number; width: number; }

function ThemeFloatingCard({ t, label, anchor }: { t: Theme; label: string; anchor: FloatingRect }) {
  const W = 176;
  const left = Math.max(8, Math.min(anchor.left + anchor.width / 2 - W / 2, window.innerWidth - W - 8));
  const top = anchor.top - 8; // will be transformed upward
  return ReactDOM.createPortal(
    <div
      className="pointer-events-none overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10"
      style={{
        position: "fixed",
        zIndex: 9999,
        width: W,
        left,
        top,
        transform: "translateY(-100%)",
        background: t.bg,
      }}
    >
      <div className="flex flex-col items-center px-3 pb-4 pt-3">
        <div
          className="mb-2 rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-widest"
          style={{ background: t.accent + "30", color: t.accent }}
        >
          FEATURE
        </div>
        <div className="text-center text-[11px] font-black leading-tight" style={{ color: t.fg }}>
          Your headline<br />goes here.
        </div>
        <div
          className="mt-2.5 flex h-14 w-8 items-center justify-center overflow-hidden rounded-xl border-2"
          style={{ borderColor: t.accent + "60", background: t.bgAlt }}
        >
          <div className="h-1 w-4 rounded-full" style={{ background: t.fgAlt + "50" }} />
        </div>
        <div className="mt-2.5 h-1 w-14 rounded-full" style={{ background: t.accent }} />
      </div>
      <div
        className="flex items-center justify-center py-1.5 text-[9px] font-bold"
        style={{ background: t.accent, color: t.bg }}
      >
        {label}
      </div>
    </div>,
    document.body,
  );
}

function ComboFloatingCard({ t, combo, anchor }: { t: Theme; combo: { name: string; description: string; emoji: string }; anchor: FloatingRect }) {
  const W = 176;
  const left = Math.max(8, Math.min(anchor.left + anchor.width / 2 - W / 2, window.innerWidth - W - 8));
  const top = anchor.top - 8;
  return ReactDOM.createPortal(
    <div
      className="pointer-events-none overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10"
      style={{
        position: "fixed",
        zIndex: 9999,
        width: W,
        left,
        top,
        transform: "translateY(-100%)",
        background: t.bg,
      }}
    >
      <div className="flex flex-col items-center px-3 pb-3 pt-3">
        <span className="text-2xl">{combo.emoji}</span>
        <div className="mt-1 text-center text-[11px] font-black" style={{ color: t.fg }}>{combo.name}</div>
        <div className="mt-1 text-center text-[9px]" style={{ color: t.muted }}>{combo.description}</div>
        <div className="mt-2 h-1 w-12 rounded-full" style={{ background: t.accent }} />
      </div>
      <div className="h-6 w-full" style={{ background: `linear-gradient(120deg, ${t.bg} 0%, ${t.bg} 40%, ${t.accent} 40%, ${t.accent} 70%, ${t.bgAlt} 70%)` }} />
    </div>,
    document.body,
  );
}

// ── Style panel: Quick start + Theme picker with live hover previews ──────────
function StylePanel({
  slide, themeId, setThemeId, onSlideChange, isPro, showUpgrade, activePattern, activeIntensity,
}: {
  slide: Slide;
  themeId: ThemeId;
  setThemeId: (v: ThemeId) => void;
  onSlideChange: (patch: Partial<Slide>) => void;
  isPro: boolean;
  showUpgrade: (f: string) => void;
  activePattern: string;
  activeIntensity: number;
}) {
  const [hoveredTheme, setHoveredTheme] = React.useState<{ id: ThemeId; rect: FloatingRect } | null>(null);
  const [hoveredCombo, setHoveredCombo] = React.useState<{ name: string; rect: FloatingRect } | null>(null);

  function enterTheme(id: ThemeId, el: HTMLElement) {
    const r = el.getBoundingClientRect();
    setHoveredTheme({ id, rect: { top: r.top, left: r.left, width: r.width } });
  }
  function enterCombo(name: string, el: HTMLElement) {
    const r = el.getBoundingClientRect();
    setHoveredCombo({ name, rect: { top: r.top, left: r.left, width: r.width } });
  }

  return (
    <div className="space-y-4 p-4">
      <PanelTitle>Style</PanelTitle>

      {/* Quick combos */}
      <div>
        <FieldLabel>Quick start</FieldLabel>
        <div className="flex gap-2 overflow-x-auto pb-1 pt-1" style={{ scrollbarWidth: "none" } as React.CSSProperties}>
          {COMBINATIONS.map((combo) => {
            const t = THEMES[combo.themeId];
            const isActive = themeId === combo.themeId && activePattern === combo.pattern && activeIntensity === combo.patternIntensity;
            return (
              <React.Fragment key={combo.name}>
                {hoveredCombo?.name === combo.name && (
                  <ComboFloatingCard t={t} combo={combo} anchor={hoveredCombo.rect} />
                )}
                <button
                  type="button"
                  title={combo.description}
                  onMouseEnter={(e) => enterCombo(combo.name, e.currentTarget)}
                  onMouseLeave={() => setHoveredCombo(null)}
                  onClick={() => { setThemeId(combo.themeId); onSlideChange({ pattern: combo.pattern as PatternId, patternIntensity: combo.patternIntensity }); }}
                  className="flex w-[68px] shrink-0 flex-col overflow-hidden rounded-xl transition-all"
                  style={{ boxShadow: isActive ? `0 0 0 2px ${t.accent}, 0 0 0 4px ${t.accent}28` : "0 0 0 1px hsl(var(--border))" }}
                >
                  <span className="block h-8 w-full" style={{ background: `linear-gradient(120deg, ${t.bg} 0%,${t.bg} 42%,${t.accent} 42%,${t.accent} 68%,${t.bgAlt} 68%)` }} />
                  <span className="flex items-center gap-1 px-1.5 py-1" style={{ backgroundColor: isActive ? t.accent + "18" : "hsl(var(--card))" }}>
                    <span className="text-[10px]">{combo.emoji}</span>
                    <span className="truncate text-[9px] font-semibold" style={{ color: isActive ? t.accent : "hsl(var(--foreground))" }}>{combo.name}</span>
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Theme swatches */}
      <div>
        <FieldLabel>Theme</FieldLabel>
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {(Object.values(THEMES) as Theme[]).map((t) => {
            const active = themeId === t.id;
            const locked = !isPro && !isThemeFree(t.id);
            return (
              <React.Fragment key={t.id}>
                {hoveredTheme?.id === t.id && !locked && (
                  <ThemeFloatingCard t={t} label={t.name} anchor={hoveredTheme.rect} />
                )}
                <button
                  type="button"
                  onMouseEnter={(e) => !locked && enterTheme(t.id, e.currentTarget)}
                  onMouseLeave={() => setHoveredTheme(null)}
                  onClick={() => {
                    if (locked) { showUpgrade("Premium themes"); return; }
                    setThemeId(t.id);
                  }}
                  title={locked ? `${t.name} — Pro` : t.name}
                  className="relative flex w-full flex-col overflow-hidden rounded-lg transition-all"
                  style={{ boxShadow: active ? `0 0 0 2px ${t.accent}, 0 0 0 4px ${t.accent}28` : "0 0 0 1px hsl(var(--border))" }}
                >
                  <span className="block h-7 w-full" style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`, opacity: locked ? 0.45 : 1 }} />
                  <span className="block truncate px-0.5 pb-1 pt-0.5 text-center text-[8px] font-semibold leading-none"
                    style={{ backgroundColor: active ? t.accent + "18" : "hsl(var(--card))", color: active ? t.accent : "hsl(var(--muted-foreground))" }}>
                    {t.name}
                  </span>
                  {locked && (
                    <span className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-black/60">
                      <Lock className="h-2 w-2 text-white/90" />
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </div>
        {!isPro && (
          <button
            type="button"
            onClick={() => showUpgrade("Premium themes")}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-violet-500/30 bg-violet-500/10 py-1.5 text-[10px] font-semibold text-violet-400 transition-all hover:bg-violet-500/20"
          >
            <Crown className="h-2.5 w-2.5" />
            Unlock 8 premium themes with Pro
          </button>
        )}
      </div>
    </div>
  );
}

function Panel({
  which, slide, locale, theme, themeId, setThemeId, onSlideChange,
  calloutMode, setCalloutMode, selectedCalloutId, onSelectCallout, onDeleteCallout, onUpdateCallout,
  onAddSticker, onAddTextSticker, selectedStickerId, onUpdateSticker, fontFamily, onFontChange, appName,
}: {
  which: NonNullable<Panel>;
  slide: Slide;
  locale: string;
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (v: ThemeId) => void;
  onSlideChange: (patch: Partial<Slide>) => void;
  calloutMode: boolean;
  setCalloutMode: (v: boolean) => void;
  selectedCalloutId: string | null;
  onSelectCallout: (id: string | null) => void;
  onDeleteCallout: (id: string) => void;
  onUpdateCallout: (c: Callout) => void;
  onAddSticker: (emoji: string) => void;
  onAddTextSticker: () => void;
  selectedStickerId?: string | null;
  onUpdateSticker?: (s: Sticker) => void;
  fontFamily?: string;
  onFontChange: (v: string) => void;
  appName?: string;
}) {
  const { isPro, showUpgrade } = usePlan();
  const [suggesting, setSuggesting] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const activePattern = slide.pattern ?? "none";
  const activeIntensity = slide.patternIntensity ?? 40;
  const localeLabel = slide.label?.[locale] ?? "";
  const localeHeadline = slide.headline?.[locale] ?? "";
  const callouts = slide.callouts || [];
  const isFeatureGraphic = slide.layout === "feature-graphic";
  const hasMedia = slide.layout !== "no-device" && slide.layout !== "feature-graphic";

  function setLocaleField(key: "label" | "headline", value: string) {
    onSlideChange({ [key]: writeLocalized(slide[key], locale, value) } as Partial<Slide>);
  }

  const headlineDefault = pickText(slide.headline, locale) || (isFeatureGraphic ? "Your tagline" : "Your headline\ngoes here.");
  const headlinePlaceholder = localeHeadline ? headlineDefault : headlineDefault;
  const labelDefault = pickText(slide.label, locale) || "FEATURE 01";

  return (
    <div className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-80 max-h-[70vh] overflow-y-auto rounded-2xl border border-border/50 bg-card/95 shadow-2xl shadow-black/25 backdrop-blur-xl">

      {/* ── Style panel ──────────────────────────────── */}
      {which === "style" && (
        <StylePanel
          slide={slide}
          themeId={themeId}
          setThemeId={setThemeId}
          onSlideChange={onSlideChange}
          isPro={isPro}
          showUpgrade={showUpgrade}
          activePattern={activePattern}
          activeIntensity={activeIntensity}
        />
      )}
      {/* ── Style panel continued (pattern / invert / gradient / font) ── */}
      {which === "style" && (
        <div className="space-y-4 px-4 pb-4">
          {/* Pattern */}
          <div>
            <FieldLabel>Pattern</FieldLabel>
            <div className="grid grid-cols-4 gap-1 pt-1">
              {Object.entries(PATTERN_LABEL).map(([id, label]) => {
                const active = activePattern === id;
                return (
                  <button key={id} type="button" onClick={() => onSlideChange({ pattern: id as PatternId })}
                    className="rounded-lg border py-1.5 text-center text-[10px] font-semibold transition-all"
                    style={active
                      ? { borderColor: theme.accent, backgroundColor: theme.accent + "20", color: theme.accent }
                      : { borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--muted-foreground))" }}>
                    {label}
                  </button>
                );
              })}
            </div>
            {activePattern !== "none" && (
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                <FieldLabel className="shrink-0">Intensity</FieldLabel>
                <input type="range" min={0} max={100} step={1} value={activeIntensity}
                  onChange={(e) => onSlideChange({ patternIntensity: Number(e.target.value) })}
                  className="flex-1" style={{ accentColor: theme.accent }} />
                <span className="w-7 text-right text-[10px] tabular-nums text-muted-foreground">{activeIntensity}%</span>
              </div>
            )}
          </div>

          {/* Inverted */}
          <button type="button" onClick={() => onSlideChange({ inverted: !slide.inverted })}
            className="flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all"
            style={slide.inverted
              ? { borderColor: theme.accent, backgroundColor: theme.bgAlt, color: theme.fgAlt }
              : { borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--background))" }}>
            <span className="h-7 w-7 shrink-0 rounded-lg"
              style={{ background: slide.inverted ? `linear-gradient(135deg,${theme.bgAlt} 50%,${theme.accent} 50%)` : `linear-gradient(135deg,${theme.bg} 50%,${theme.accent} 50%)` }} />
            <span className="flex-1 text-xs font-semibold">{slide.inverted ? "Inverted" : "Normal"}</span>
            <span className="rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={slide.inverted ? { backgroundColor: theme.accent + "33", color: theme.accent } : { backgroundColor: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" }}>
              {slide.inverted ? "on" : "off"}
            </span>
          </button>

          {/* Frame color */}
          <ToolbarFrameColorPicker
            value={slide.frameColor}
            onChange={(c) => onSlideChange({ frameColor: c })}
            accent={theme.accent}
          />

          {/* Custom background gradient */}
          <div>
            <div className="flex items-center justify-between">
              <FieldLabel>Background Gradient</FieldLabel>
              <button
                type="button"
                onClick={() => {
                  if (slide.gradient) {
                    onSlideChange({ gradient: undefined });
                  } else {
                    onSlideChange({ gradient: { color1: theme.bg, color2: theme.accent, angle: 135 } });
                  }
                }}
                className="rounded-md px-2 py-0.5 text-[10px] font-semibold transition-all"
                style={slide.gradient
                  ? { background: theme.accent + "22", color: theme.accent }
                  : { background: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" }}>
                {slide.gradient ? "Reset to theme" : "Customize"}
              </button>
            </div>

            {slide.gradient && (
              <div className="mt-2 space-y-3">
                <div
                  className="h-10 w-full rounded-xl border border-border/40"
                  style={{ background: `linear-gradient(${slide.gradient.angle}deg, ${slide.gradient.color1} 0%, ${slide.gradient.color2} 100%)` }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground">Color 1</p>
                    <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2 transition-all hover:bg-muted/60">
                      <input type="color" value={slide.gradient.color1}
                        onChange={(e) => onSlideChange({ gradient: { ...slide.gradient!, color1: e.target.value } })}
                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0" />
                      <span className="font-mono text-[10px] uppercase">{slide.gradient.color1}</span>
                    </label>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground">Color 2</p>
                    <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2 transition-all hover:bg-muted/60">
                      <input type="color" value={slide.gradient.color2}
                        onChange={(e) => onSlideChange({ gradient: { ...slide.gradient!, color2: e.target.value } })}
                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0" />
                      <span className="font-mono text-[10px] uppercase">{slide.gradient.color2}</span>
                    </label>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground">Angle</p>
                    <span className="tabular-nums text-[10px] font-semibold">{slide.gradient.angle}°</span>
                  </div>
                  <input type="range" min={0} max={360} step={1} value={slide.gradient.angle}
                    onChange={(e) => onSlideChange({ gradient: { ...slide.gradient!, angle: Number(e.target.value) } })}
                    className="w-full" style={{ accentColor: theme.accent }} />
                  <div className="grid grid-cols-6 gap-1">
                    {[0, 45, 90, 135, 180, 225].map((a) => {
                      const active = slide.gradient!.angle === a;
                      return (
                        <button key={a} type="button"
                          onClick={() => onSlideChange({ gradient: { ...slide.gradient!, angle: a } })}
                          className="rounded-lg border py-1 text-center text-[9px] font-bold transition-all"
                          style={active
                            ? { borderColor: theme.accent, backgroundColor: theme.accent + "20", color: theme.accent }
                            : { borderColor: "hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}>
                          {a}°
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10px] text-muted-foreground">Presets</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { c1: "#0f0c29", c2: "#302b63", a: 135, label: "Cosmos" },
                      { c1: "#f7971e", c2: "#ffd200", a: 135, label: "Sunrise" },
                      { c1: "#11998e", c2: "#38ef7d", a: 135, label: "Mint" },
                      { c1: "#fc4a1a", c2: "#f7b733", a: 135, label: "Fire" },
                      { c1: "#4776e6", c2: "#8e54e9", a: 135, label: "Violet" },
                      { c1: "#f953c6", c2: "#b91d73", a: 135, label: "Candy" },
                      { c1: "#43cea2", c2: "#185a9d", a: 160, label: "Ocean" },
                      { c1: "#1a1a2e", c2: "#16213e", a: 180, label: "Midnight" },
                    ].map(({ c1, c2, a, label }) => (
                      <button key={label} type="button" title={label}
                        onClick={() => onSlideChange({ gradient: { color1: c1, color2: c2, angle: a } })}
                        className="flex flex-col overflow-hidden rounded-lg border border-border/40 transition-all hover:scale-105">
                        <span className="block h-7 w-full" style={{ background: `linear-gradient(${a}deg, ${c1}, ${c2})` }} />
                        <span className="block truncate px-0.5 pb-1 pt-0.5 text-center text-[8px] font-semibold text-muted-foreground">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Font family */}
          <div className="space-y-3">
            <FieldLabel>Font</FieldLabel>
            {(["modern", "display", "multilingual"] as const).map((cat) => {
              const catLabel = cat === "modern" ? "Modern / Clean" : cat === "display" ? "Display / Expressive" : "Multilingual / Script";
              const fonts = FONT_OPTIONS.filter((f) => f.category === cat);
              return (
                <div key={cat}>
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60">{catLabel}</p>
                  <div className="grid grid-cols-2 gap-1">
                    {fonts.map((f) => {
                      const active = (fontFamily || "Inter") === f.css;
                      return (
                        <button key={f.id} type="button" onClick={() => onFontChange(f.css)}
                          className="truncate rounded-lg border px-2 py-1.5 text-left text-[11px] font-semibold transition-all"
                          style={{
                            fontFamily: f.css,
                            borderColor: active ? theme.accent : "hsl(var(--border))",
                            backgroundColor: active ? theme.accent + "20" : "hsl(var(--card))",
                            color: active ? theme.accent : "hsl(var(--foreground))",
                          }}>
                          {f.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Content panel ────────────────────────────── */}
      {which === "content" && (
        <div className="space-y-3 p-4">
          <PanelTitle>Content</PanelTitle>

          <div className="space-y-1.5">
            <FieldLabel>Layout</FieldLabel>
            <Select value={slide.layout} onValueChange={(layout) => {
              const next = layout as SlideLayout;
              onSlideChange({ layout: next, transforms: undefined, screenshotSecondary: next === "two-devices" ? slide.screenshotSecondary || slide.screenshot : undefined });
            }}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(LAYOUT_LABEL).map(([l, label]) => (
                  <SelectItem key={l} value={l} className="text-xs">{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!isFeatureGraphic && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <FieldLabel>Label</FieldLabel>
                <InlineTranslate
                  text={localeLabel}
                  onTranslated={(t) => setLocaleField("label", t)}
                  onFontChange={onFontChange}
                />
              </div>
              <Input value={localeLabel} onChange={(e) => setLocaleField("label", e.target.value)} placeholder={labelDefault} className="h-8 text-xs" />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <FieldLabel>{isFeatureGraphic ? "Tagline" : "Headline"}</FieldLabel>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-muted-foreground/60">newline = break</span>
                <InlineTranslate
                  text={localeHeadline}
                  onTranslated={(t) => setLocaleField("headline", t)}
                  onFontChange={onFontChange}
                />
              </div>
            </div>
            <Textarea value={localeHeadline} onChange={(e) => setLocaleField("headline", e.target.value)}
              rows={3} placeholder={headlinePlaceholder} className="resize-none text-xs" />
          </div>

          {/* AI headline suggestions */}
          <div className="space-y-1.5">
            {isPro ? (
              <>
                <button
                  type="button"
                  disabled={suggesting}
                  onClick={async () => {
                    setSuggesting(true);
                    setSuggestions([]);
                    try {
                      const resp = await fetch("/api/suggest", {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({
                          appName: appName || "My App",
                          layout: slide.layout,
                          label: localeLabel,
                        }),
                      });
                      const json = (await resp.json()) as { ok: boolean; suggestions?: string[] };
                      if (json.ok && json.suggestions) setSuggestions(json.suggestions);
                    } catch {
                      /* ignore */
                    } finally {
                      setSuggesting(false);
                    }
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-muted/30 py-1.5 text-[11px] font-semibold transition-all hover:bg-muted/60 disabled:opacity-50"
                  style={{ color: theme.accent }}
                >
                  {suggesting ? (
                    <><span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" /> Generating…</>
                  ) : (
                    <><Sparkles className="h-3 w-3" /> Suggest headlines</>
                  )}
                </button>
                {suggestions.length > 0 && (
                  <div className="space-y-1">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => { setLocaleField("headline", s); setSuggestions([]); }}
                        className="w-full rounded-lg border border-border/60 bg-card px-3 py-2 text-left text-[11px] leading-snug transition-all hover:border-primary/50 hover:bg-muted/50"
                      >
                        {s.replace(/\\n/g, " · ")}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => showUpgrade("AI headline suggestions")}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 py-1.5 text-[11px] font-semibold text-violet-400 transition-all hover:bg-violet-500/20"
              >
                <Lock className="h-3 w-3" />
                AI headlines — Pro feature
                <Crown className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Media panel ──────────────────────────────── */}
      {which === "media" && (
        <div className="space-y-3 p-4">
          <PanelTitle>Media</PanelTitle>
          {hasMedia ? (
            <>
              <div className="space-y-1.5">
                <FieldLabel>{slide.layout === "two-devices" ? "Front screenshot" : "Screenshot"}</FieldLabel>
                <ScreenshotPicker label="Primary" value={slide.screenshot} onChange={(v) => onSlideChange({ screenshot: v })} />
              </div>
              {slide.layout === "two-devices" && (
                <div className="space-y-1.5">
                  <FieldLabel>Back screenshot</FieldLabel>
                  <ScreenshotPicker label="Secondary (back layer)" value={slide.screenshotSecondary || ""} onChange={(v) => onSlideChange({ screenshotSecondary: v })} />
                </div>
              )}
            </>
          ) : (
            <p className="rounded-xl border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
              This layout doesn't use a screenshot.
            </p>
          )}
        </div>
      )}

      {/* ── Callouts panel ───────────────────────────── */}
      {which === "callouts" && (
        <div className="space-y-3 p-4">
          <PanelTitle>Callouts</PanelTitle>

          {/* Mode toggle */}
          <button type="button" onClick={() => setCalloutMode(!calloutMode)}
            className="flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all"
            style={calloutMode
              ? { borderColor: theme.accent, backgroundColor: theme.accent + "18", color: theme.accent }
              : { borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--foreground))" }}>
            <Crosshair className="h-4 w-4 shrink-0" />
            <span className="flex-1">{calloutMode ? "Drawing — drag on canvas" : "Draw Callout"}</span>
            {calloutMode && (
              <span className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                style={{ backgroundColor: theme.accent + "33", color: theme.accent }}>active</span>
            )}
          </button>

          {calloutMode && (
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Drag over any region of the canvas to create a magnified callout bubble.
            </p>
          )}

          {/* Callout list */}
          {callouts.length > 0 ? (
            <div className="space-y-2">
              {callouts.map((c, i) => {
                const isSel = c.id === selectedCalloutId;
                return (
                  <div key={c.id} className="rounded-xl border transition-all"
                    style={isSel
                      ? { borderColor: theme.accent, backgroundColor: theme.accent + "10" }
                      : { borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))" }}>
                    <div role="button" tabIndex={0}
                      onClick={() => onSelectCallout(isSel ? null : c.id)}
                      onKeyDown={(e) => e.key === "Enter" && onSelectCallout(isSel ? null : c.id)}
                      className="flex w-full cursor-pointer items-center gap-2 px-3 py-2">
                      <ZoomIn className="h-3.5 w-3.5 shrink-0" style={{ color: isSel ? theme.accent : "hsl(var(--muted-foreground))" }} />
                      <span className="flex-1 text-left text-[11px] font-semibold" style={{ color: isSel ? theme.accent : "hsl(var(--foreground))" }}>
                        Callout {i + 1}
                      </span>
                      <span className="text-[10px] tabular-nums text-muted-foreground">{c.zoom}×</span>
                      <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteCallout(c.id); }}
                        className="ml-1 rounded p-0.5 text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    {isSel && (
                      <div className="border-t px-3 pb-3 pt-2">
                        <div className="flex items-center gap-3">
                          <Label className="shrink-0 text-[10px] text-muted-foreground">Zoom</Label>
                          <input type="range" min={1} max={6} step={0.5} value={c.zoom}
                            onChange={(e) => onUpdateCallout({ ...c, zoom: Number(e.target.value) })}
                            className="flex-1" style={{ accentColor: theme.accent }} />
                          <span className="w-7 text-right text-[10px] tabular-nums text-muted-foreground">{c.zoom}×</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            !calloutMode && (
              <p className="text-center text-[11px] text-muted-foreground">No callouts yet. Click "Draw Callout" then drag over the canvas.</p>
            )
          )}
        </div>
      )}

      {/* ── Stickers panel ───────────────────────────── */}
      {which === "stickers" && (
        <div className="space-y-4 p-4">
          <PanelTitle>Stickers & Text Badges</PanelTitle>

          {/* ── Text Badge section ── */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary/80">Text Badge</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Add a styled text label — price tags, "NEW", CTAs — anywhere on the slide.
            </p>
            <button
              type="button"
              onClick={onAddTextSticker}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[12px] font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95"
            >
              <Type className="h-3.5 w-3.5" />
              Add text badge
            </button>
            <div className="flex flex-wrap gap-1.5">
              {TEXT_BADGE_PRESETS.map((p) => (
                <button
                  key={p.text}
                  type="button"
                  onClick={() => {
                    onAddTextSticker();
                    setTimeout(() => {
                      if (!selectedStickerId) return;
                      const stickers = slide.stickers || [];
                      const last = stickers[stickers.length - 1];
                      if (last?.kind === "text") {
                        onUpdateSticker?.({ ...last, text: p.text, bg: p.bg, color: p.color });
                      }
                    }, 50);
                  }}
                  className="flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold leading-none transition-all hover:scale-105 active:scale-95"
                  style={{ background: p.bg, color: p.color }}
                >
                  {p.text}
                </button>
              ))}
            </div>
          </div>

          {/* ── Selected text sticker inspector ── */}
          {(() => {
            const sel = (slide.stickers || []).find((s) => s.id === selectedStickerId && s.kind === "text") as TextSticker | undefined;
            if (!sel) return null;
            return (
              <div className="rounded-xl border border-border bg-card p-3 space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Edit selected badge</p>
                <div className="space-y-2">
                  <FieldLabel>Text</FieldLabel>
                  <Input
                    value={sel.text}
                    onChange={(e) => onUpdateSticker?.({ ...sel, text: e.target.value })}
                    className="h-8 text-[12px]"
                    placeholder="Label text…"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <FieldLabel>Font size</FieldLabel>
                    <input
                      type="range"
                      min={32}
                      max={160}
                      step={4}
                      value={sel.fontSize}
                      onChange={(e) => onUpdateSticker?.({ ...sel, fontSize: Number(e.target.value) })}
                      className="w-full accent-primary"
                    />
                    <p className="text-[10px] text-muted-foreground text-right">{sel.fontSize}px</p>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Weight</FieldLabel>
                    <div className="flex gap-1">
                      {(["400", "700", "900"] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => onUpdateSticker?.({ ...sel, fontWeight: w })}
                          className="flex-1 rounded-lg border py-1 text-[10px] transition-all"
                          style={sel.fontWeight === w
                            ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))", borderColor: "hsl(var(--primary))" }
                            : { borderColor: "hsl(var(--border))" }}
                        >
                          {w === "400" ? "Reg" : w === "700" ? "Bold" : "Black"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <FieldLabel>Text color</FieldLabel>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sel.color}
                        onChange={(e) => onUpdateSticker?.({ ...sel, color: e.target.value })}
                        className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                      />
                      <span className="text-[10px] text-muted-foreground font-mono">{sel.color}</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel>Background</FieldLabel>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sel.bg === "transparent" ? "#000000" : sel.bg}
                        onChange={(e) => onUpdateSticker?.({ ...sel, bg: e.target.value })}
                        className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                      />
                      <span className="text-[10px] text-muted-foreground font-mono">{sel.bg}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <FieldLabel>Shape</FieldLabel>
                  <div className="flex gap-1.5">
                    {(["pill", "rect", "none"] as TextStickerShape[]).map((shape) => (
                      <button
                        key={shape}
                        type="button"
                        onClick={() => onUpdateSticker?.({ ...sel, shape })}
                        className="flex-1 rounded-lg border py-1.5 text-[11px] capitalize transition-all"
                        style={sel.shape === shape
                          ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))", borderColor: "hsl(var(--primary))" }
                          : { borderColor: "hsl(var(--border))" }}
                      >
                        {shape}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ── Emoji grid ── */}
          <div>
            <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">Emoji</p>
            {STICKER_GRID.map((group) => (
              <div key={group.label} className="mb-2">
                <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">{group.label}</p>
                <div className="grid grid-cols-8 gap-1">
                  {group.items.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => onAddSticker(emoji)}
                      className="flex h-9 w-full items-center justify-center rounded-xl border border-border/50 bg-card text-xl transition-all hover:scale-110 hover:border-primary/40 hover:bg-muted/60 hover:shadow-sm active:scale-95"
                      title={`Add ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ── On this slide ── */}
          {(slide.stickers || []).length > 0 && (
            <div>
              <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">On this slide</p>
              <div className="flex flex-wrap gap-1.5">
                {(slide.stickers || []).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-1.5 rounded-lg border border-border/50 bg-card px-2 py-1"
                    style={selectedStickerId === s.id ? { borderColor: "hsl(var(--primary))", background: "hsl(var(--primary)/0.08)" } : {}}
                  >
                    {s.kind === "text" ? (
                      <span
                        className="text-[11px] font-bold leading-none max-w-[64px] truncate"
                        style={{ color: s.bg }}
                      >
                        T: {s.text}
                      </span>
                    ) : (
                      <span className="text-base leading-none">{s.emoji}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => onSlideChange({ stickers: (slide.stickers || []).filter((sk) => sk.id !== s.id) })}
                      className="text-muted-foreground/50 transition-colors hover:text-destructive"
                      title="Remove"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── InlineTranslate ──────────────────────────────────────────────────────────

function InlineTranslate({
  text,
  onTranslated,
  onFontChange,
}: {
  text: string;
  onTranslated: (translated: string) => void;
  onFontChange: (css: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [translating, setTranslating] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  async function handleTranslate() {
    if (!selected || !text.trim()) return;
    const lang = TRANSLATE_LANGUAGES.find((l) => l.code === selected);
    if (!lang) return;
    setTranslating(true);
    try {
      const resp = await fetch("/api/translate-field", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, targetLanguage: lang.name }),
      });
      const json = (await resp.json()) as { ok: boolean; translated?: string };
      if (json.ok && json.translated) {
        onTranslated(json.translated);
        if (lang.fontId) {
          const fontOpt = FONT_OPTIONS.find((f) => f.id === lang.fontId);
          if (fontOpt) onFontChange(fontOpt.css);
        }
        setOpen(false);
        setSelected(null);
      }
    } catch {
      /* ignore */
    } finally {
      setTranslating(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Translate this field"
        className="flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground transition-all hover:bg-muted/60 hover:text-foreground"
      >
        <Languages className="h-2.5 w-2.5" />
        <span>Translate</span>
      </button>

      {open && (
        <div className="absolute bottom-full right-0 z-[60] mb-2 w-72 rounded-xl border border-border/60 bg-card/98 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="p-3 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Translate to</p>
            <div className="grid grid-cols-2 gap-1 max-h-44 overflow-y-auto pr-0.5" style={{ scrollbarWidth: "thin" }}>
              {TRANSLATE_LANGUAGES.map((lang) => {
                const active = selected === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    disabled={translating}
                    onClick={() => setSelected(lang.code)}
                    className="flex flex-col rounded-lg border px-2.5 py-1.5 text-left transition-all disabled:opacity-50"
                    style={{
                      borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
                      backgroundColor: active ? "hsl(var(--primary) / 0.12)" : "transparent",
                    }}
                  >
                    <span className="text-[12px] font-semibold leading-tight" style={{ color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>
                      {lang.nativeName}
                    </span>
                    <span className="text-[9px] text-muted-foreground">{lang.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!selected || !text.trim() || translating}
              onClick={handleTranslate}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-semibold text-primary-foreground transition-all disabled:opacity-40 hover:opacity-90"
            >
              {translating ? (
                <><Loader2 className="h-3 w-3 animate-spin" /> Translating…</>
              ) : (
                <><Languages className="h-3 w-3" /> Apply translation</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{children}</p>;
}

function FieldLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <Label className={`text-[10px] text-muted-foreground ${className ?? ""}`}>{children}</Label>;
}

function PanelButton({ icon, label, active, disabled, onClick, accent }: {
  icon: React.ReactNode; label: string; active: boolean; disabled?: boolean; onClick: () => void; accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className="flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium transition-all disabled:opacity-40"
      style={active || accent
        ? { backgroundColor: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
        : { color: "hsl(var(--foreground))" }}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function Pip() {
  return <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 rounded-full bg-border/70" />;
}

function PlanStatus() {
  const { isPro, showUpgrade } = usePlan();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function downgrade() {
    try { localStorage.setItem("screencraft:plan:v1", "free"); } catch {}
    window.location.reload();
  }

  if (!isPro) {
    return (
      <button
        type="button"
        onClick={() => showUpgrade()}
        className="flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold transition-all"
        style={{
          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
          color: "#fff",
        }}
        title="Upgrade to Pro"
      >
        <Crown className="h-3 w-3" />
        <span className="hidden sm:inline">Go Pro</span>
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold transition-all"
        style={{
          background: open
            ? "linear-gradient(135deg, #6d28d9, #4338ca)"
            : "linear-gradient(135deg, #7c3aed, #4f46e5)",
          color: "#fff",
        }}
        title="Pro plan"
      >
        <Crown className="h-3 w-3 text-yellow-300" />
        <span className="hidden sm:inline">Pro</span>
      </button>

      {open && (
        <div className="absolute bottom-[calc(100%+10px)] right-0 w-64 rounded-2xl border border-border/50 bg-card/95 shadow-2xl shadow-black/25 backdrop-blur-xl">
          <div className="p-4 space-y-3">
            {/* Header */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600">
                <Crown className="h-4 w-4 text-yellow-300" />
              </div>
              <div>
                <p className="text-[12px] font-bold">ScreenCraft Pro</p>
                <p className="text-[10px] text-muted-foreground">All features unlocked</p>
              </div>
            </div>

            {/* Features reminder */}
            <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/20 p-3">
              {["10 themes", "All 6 devices", "AI headline suggestions"].map((f) => (
                <div key={f} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Check className="h-3 w-3 text-violet-500 shrink-0" />
                  {f}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-1.5">
              <a
                href="https://billing.stripe.com/p/login/screencraft"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/60 py-2 text-[11px] font-semibold transition-all hover:bg-muted/40"
                onClick={() => setOpen(false)}
              >
                Manage subscription ↗
              </a>
              <button
                type="button"
                onClick={downgrade}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/60 py-2 text-[11px] font-semibold text-muted-foreground transition-all hover:border-destructive/40 hover:text-destructive"
              >
                Downgrade to Free
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SaveStatus({ savedAt, saveError }: { savedAt: number | null; saveError: string | null }) {
  const [, setTick] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 60_000);
    return () => clearInterval(t);
  }, []);
  if (saveError) return <span className="flex items-center text-[11px] text-destructive" title={saveError}><AlertTriangle className="h-3 w-3" /></span>;
  if (!savedAt) return <span className="text-muted-foreground"><Cloud className="h-3 w-3" /></span>;
  const seconds = Math.max(0, Math.round((Date.now() - savedAt) / 1000));
  return <span className="text-muted-foreground" title={`Saved ${seconds}s ago`}><Check className={`h-3 w-3 ${seconds < 5 ? "text-green-500" : ""}`} /></span>;
}

const TOOLBAR_FRAME_PRESETS = [
  { label: "Default", color: undefined },
  { label: "Graphite", color: "#3d3d3f" },
  { label: "Silver", color: "#b8b8c0" },
  { label: "Starlight", color: "#e8e4db" },
  { label: "Midnight", color: "#1a1e2a" },
  { label: "Gold", color: "#c5a46e" },
  { label: "Rose Gold", color: "#c78b82" },
  { label: "Blue", color: "#2e5287" },
  { label: "Green", color: "#3d6b4a" },
  { label: "Purple", color: "#6e4f8c" },
  { label: "Red", color: "#8b2020" },
] as const;

function ToolbarFrameColorPicker({
  value,
  onChange,
  accent,
}: {
  value?: string;
  onChange: (color: string | undefined) => void;
  accent: string;
}) {
  const isDefault = !value;
  const colorInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <FieldLabel>Frame color</FieldLabel>
        {!isDefault && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-[9px] text-muted-foreground/60 underline-offset-2 hover:text-muted-foreground hover:underline"
          >
            Reset
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {TOOLBAR_FRAME_PRESETS.map((preset) => {
          const isActive = preset.color === undefined ? isDefault : value === preset.color;
          return (
            <button
              key={preset.label}
              type="button"
              title={preset.label}
              onClick={() => onChange(preset.color)}
              aria-pressed={isActive}
              className="relative h-6 w-6 rounded-full transition-transform hover:scale-110 focus-visible:outline-none"
              style={{
                background: preset.color ?? "linear-gradient(135deg, #2a2a2e 50%, #b8b8c0 50%)",
                boxShadow: isActive
                  ? `0 0 0 2px hsl(var(--background)), 0 0 0 4px ${accent}`
                  : "0 0 0 1px hsl(var(--border))",
              }}
            >
              {preset.color === undefined && (
                <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white/80 mix-blend-difference">
                  —
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          title="Custom color"
          onClick={() => colorInputRef.current?.click()}
          className="relative h-6 w-6 overflow-hidden rounded-full transition-transform hover:scale-110"
          style={{
            background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
            boxShadow:
              value && !TOOLBAR_FRAME_PRESETS.some((p) => p.color === value)
                ? `0 0 0 2px hsl(var(--background)), 0 0 0 4px ${accent}`
                : "0 0 0 1px hsl(var(--border))",
          }}
        >
          <input
            ref={colorInputRef}
            type="color"
            value={value && value.startsWith("#") ? value : "#3d3d3f"}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Custom frame color"
          />
        </button>
      </div>
      {!isDefault && (
        <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1.5">
          <span className="h-4 w-4 shrink-0 rounded-full border border-white/10" style={{ background: value }} />
          <span className="flex-1 font-mono text-[10px] text-muted-foreground">{value}</span>
        </div>
      )}
    </div>
  );
}
