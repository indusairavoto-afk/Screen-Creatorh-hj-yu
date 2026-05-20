import * as React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import EditorPage from "@/pages/editor";
import CheckoutSuccessPage from "@/pages/checkout-success";
import { UpgradeModal } from "@/components/upgrade-modal";
import {
  PlanContext,
  readPlanFromStorage,
  writePlanToStorage,
  PRO_PROMO_CODES,
  fetchServerPlanStatus,
} from "@/lib/plan";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/editor" component={EditorPage} />
      <Route path="/checkout/success" component={CheckoutSuccessPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isPro, setIsPro] = React.useState(() => readPlanFromStorage());
  const [upgradeOpen, setUpgradeOpen] = React.useState(false);
  const [upgradeFeature, setUpgradeFeature] = React.useState<string | undefined>();

  React.useEffect(() => {
    if (isPro) return;
    fetchServerPlanStatus().then((serverIsPro) => {
      if (serverIsPro) {
        setIsPro(true);
        writePlanToStorage(true);
      }
    });
  }, []);

  function showUpgrade(feature?: string) {
    setUpgradeFeature(feature);
    setUpgradeOpen(true);
  }

  function activatePro(code: string): boolean {
    const normalized = code.trim().toUpperCase();
    if (PRO_PROMO_CODES.includes(normalized)) {
      setIsPro(true);
      writePlanToStorage(true);
      return true;
    }
    return false;
  }

  function setPro(value: boolean) {
    setIsPro(value);
    writePlanToStorage(value);
  }

  const planValue = React.useMemo(
    () => ({ isPro, showUpgrade, activatePro, setPro }),
    [isPro],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <PlanContext.Provider value={planValue}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
          <UpgradeModal
            open={upgradeOpen}
            onClose={() => setUpgradeOpen(false)}
            feature={upgradeFeature}
          />
        </TooltipProvider>
      </PlanContext.Provider>
    </QueryClientProvider>
  );
}

export default App;
