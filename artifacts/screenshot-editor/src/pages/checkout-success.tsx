import * as React from "react";
import { useLocation } from "wouter";
import { Crown, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { writePlanToStorage, getOrCreateSessionId } from "@/lib/plan";

export default function CheckoutSuccessPage() {
  const [, navigate] = useLocation();
  const [status, setStatus] = React.useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutSessionId = params.get("session_id") ?? "";
    const planSession = params.get("plan_session") ?? getOrCreateSessionId();

    if (!checkoutSessionId) {
      setErrorMsg("Missing payment session — please contact support.");
      setStatus("error");
      return;
    }

    fetch("/api/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checkoutSessionId, sessionId: planSession }),
    })
      .then(async (resp) => {
        const data = await resp.json() as { ok?: boolean; isPro?: boolean; error?: string };
        if (data.ok && data.isPro) {
          writePlanToStorage(true);
          setStatus("success");
          setTimeout(() => navigate("/editor"), 3000);
        } else {
          setErrorMsg(data.error ?? "Activation failed. Your payment was received — please refresh.");
          setStatus("error");
        }
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : "Network error — please refresh the editor.");
        setStatus("error");
      });
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 p-6">
      <div className="w-full max-w-sm rounded-2xl border bg-background p-8 shadow-xl text-center space-y-5">
        {status === "loading" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-violet-500" />
            <h1 className="text-xl font-bold">Activating your Pro plan…</h1>
            <p className="text-sm text-muted-foreground">Just a moment while we confirm your payment.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg">
              <Crown className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome to Pro!</h1>
            <p className="text-sm text-muted-foreground">
              Your subscription is active. All premium themes, devices, and AI features are unlocked.
            </p>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
              Redirecting you to the editor…
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <AlertCircle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
            </div>
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">{errorMsg}</p>
            <button
              type="button"
              onClick={() => navigate("/editor")}
              className="w-full rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 transition-colors"
            >
              Go to editor
            </button>
          </>
        )}
      </div>
    </div>
  );
}
