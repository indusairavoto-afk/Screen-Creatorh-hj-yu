import * as React from "react";
import { Check, Crown, ExternalLink, Loader2, Lock, Sparkles, X, Zap } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePlan, getOrCreateSessionId } from "@/lib/plan";

const PRO_FEATURES = [
  { icon: "🎨", label: "8 premium themes", sub: "Midnight, Rose, Forest, Sunset, Arctic, Neon + more" },
  { icon: "📱", label: "All device types", sub: "iPad, Android 7\", Android 10\", Feature Graphic" },
  { icon: "✨", label: "AI headline suggestions", sub: "Generate 5 punchy App Store headlines instantly" },
  { icon: "🌍", label: "Multi-locale translate", sub: "Auto-translate all slides to 20+ languages" },
  { icon: "💾", label: "Cloud project sync", sub: "Access your project from any machine" },
  { icon: "⚡", label: "Priority support", sub: "Direct help when you need it" },
];

const FREE_FEATURES = [
  "2 themes (Clean Light, Dark Bold)",
  "iPhone + Android Phone",
  "Unlimited slides",
  "All 7 layouts",
  "Drag-and-drop screenshots",
  "Export PNG zip",
];

type Price = {
  id: string;
  unit_amount: number;
  currency: string;
  recurring: { interval: string } | null;
};

type Props = {
  open: boolean;
  onClose: () => void;
  feature?: string;
};

export function UpgradeModal({ open, onClose, feature }: Props) {
  const { activatePro } = usePlan();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [codeMode, setCodeMode] = React.useState(false);
  const [prices, setPrices] = React.useState<Price[]>([]);
  const [loadingCheckout, setLoadingCheckout] = React.useState(false);
  const [checkoutError, setCheckoutError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    fetch("/api/prices")
      .then((r) => r.json())
      .then((data: { ok?: boolean; prices?: Price[] }) => {
        if (data.ok && data.prices) setPrices(data.prices);
      })
      .catch(() => {});
  }, [open]);

  const monthlyPrice = prices.find(
    (p) => p.recurring?.interval === "month"
  );
  const yearlyPrice = prices.find(
    (p) => p.recurring?.interval === "year"
  );

  async function handleCheckout(priceId: string) {
    setLoadingCheckout(true);
    setCheckoutError("");
    try {
      const sessionId = getOrCreateSessionId();
      const resp = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, priceId }),
      });
      const data = await resp.json() as { ok?: boolean; url?: string; error?: string };
      if (data.ok && data.url) {
        window.location.href = data.url;
      } else {
        setCheckoutError(data.error ?? "Could not start checkout. Please try again.");
        setLoadingCheckout(false);
      }
    } catch {
      setCheckoutError("Network error. Please try again.");
      setLoadingCheckout(false);
    }
  }

  function handleActivate() {
    const ok = activatePro(code);
    if (ok) {
      setSuccess(true);
      setError("");
      setTimeout(onClose, 1800);
    } else {
      setError("Invalid code. Try SCREENCRAFT-PRO to demo Pro features.");
    }
  }

  function handleClose() {
    setCode("");
    setError("");
    setSuccess(false);
    setCodeMode(false);
    setCheckoutError("");
    setLoadingCheckout(false);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 px-6 pt-8 pb-6 text-white">
          <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-6 bottom-0 h-32 w-32 rounded-full bg-purple-400/20 blur-2xl" />
          <button
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Crown className="h-5 w-5 text-yellow-300" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/60">ScreenCraft</p>
              <h2 className="text-xl font-extrabold tracking-tight">Upgrade to Pro</h2>
            </div>
          </div>
          {feature && (
            <div className="relative mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm">
              <Lock className="h-3.5 w-3.5 shrink-0 text-yellow-300" />
              <span className="text-white/90"><span className="font-semibold text-white">{feature}</span> is a Pro feature.</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Pricing */}
          <div className="flex items-end gap-1">
            <span className="text-4xl font-extrabold tracking-tight">
              {monthlyPrice ? `$${(monthlyPrice.unit_amount / 100).toFixed(0)}` : "$12"}
            </span>
            <span className="mb-1 text-sm text-muted-foreground">/ month</span>
            {yearlyPrice && (
              <span className="mb-1 ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                or ${(yearlyPrice.unit_amount / 100).toFixed(0)}/year — save{" "}
                {monthlyPrice
                  ? Math.round((1 - yearlyPrice.unit_amount / (monthlyPrice.unit_amount * 12)) * 100)
                  : 31}%
              </span>
            )}
            {!yearlyPrice && (
              <span className="mb-1 ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                or $99/year — save 31%
              </span>
            )}
          </div>

          {/* Comparison */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Free</p>
              <ul className="space-y-1.5">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground/60" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border-2 border-violet-500/60 bg-violet-50/50 p-3 dark:bg-violet-950/20">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">Pro — everything +</p>
              <ul className="space-y-1.5">
                {PRO_FEATURES.map((f) => (
                  <li key={f.label} className="flex items-start gap-1.5">
                    <span className="text-[12px]">{f.icon}</span>
                    <span className="text-[11px] font-semibold text-foreground">{f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions */}
          {success ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
              Pro unlocked! Enjoy all features.
            </div>
          ) : codeMode ? (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={code}
                  onChange={(e) => { setCode(e.target.value); setError(""); }}
                  placeholder="Enter promo / license code"
                  className="h-9 text-sm font-mono"
                  onKeyDown={(e) => e.key === "Enter" && handleActivate()}
                  autoFocus
                />
                <Button size="sm" onClick={handleActivate} className="shrink-0 bg-violet-600 hover:bg-violet-500">
                  Activate
                </Button>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <button
                type="button"
                onClick={() => setCodeMode(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {checkoutError && (
                <p className="text-xs text-destructive text-center">{checkoutError}</p>
              )}
              <Button
                className="w-full gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold h-10"
                disabled={loadingCheckout}
                onClick={() => {
                  const priceId = monthlyPrice?.id;
                  if (priceId) {
                    handleCheckout(priceId);
                  } else {
                    setCheckoutError("Payment not yet configured. Try a promo code below.");
                  }
                }}
              >
                {loadingCheckout ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                {loadingCheckout
                  ? "Redirecting…"
                  : `Upgrade Now — $${monthlyPrice ? (monthlyPrice.unit_amount / 100).toFixed(0) : "12"} / month`}
              </Button>
              {yearlyPrice && (
                <Button
                  variant="outline"
                  className="w-full gap-2 h-9 text-sm"
                  disabled={loadingCheckout}
                  onClick={() => handleCheckout(yearlyPrice.id)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Annual plan — ${(yearlyPrice.unit_amount / 100).toFixed(0)}/year (save{" "}
                  {monthlyPrice
                    ? Math.round((1 - yearlyPrice.unit_amount / (monthlyPrice.unit_amount * 12)) * 100)
                    : 31}%)
                </Button>
              )}
              <button
                type="button"
                onClick={() => setCodeMode(true)}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Have a promo or license code?
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProBadge({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-sm transition-opacity hover:opacity-90"
    >
      <Crown className="h-2.5 w-2.5" />
      Pro
    </button>
  );
}
