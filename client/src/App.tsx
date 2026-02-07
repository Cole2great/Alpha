import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeProvider } from "next-themes";

import Dashboard from "@/pages/dashboard";
import Markets from "@/pages/markets";
import Trade from "@/pages/trade";
import CopyTrading from "@/pages/copy-trading";
import TraderDetail from "@/pages/trader-detail";
import AIBots from "@/pages/ai-bots";
import BotDetail from "@/pages/bot-detail";
import WalletPage from "@/pages/wallet";
import TransactionHistory from "@/pages/transaction-history";
import TradingHistory from "@/pages/trading-history";
import Notifications from "@/pages/notifications";
import Support from "@/pages/support";
import Account from "@/pages/account";
import Settings from "@/pages/settings";
import KYC from "@/pages/kyc";
import Referral from "@/pages/referral";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/markets" component={Markets} />
        <Route path="/trade/:symbol" component={Trade} />
        <Route path="/copy-trading" component={CopyTrading} />
        <Route path="/copy-trading/:id" component={TraderDetail} />
        <Route path="/ai-bots" component={AIBots} />
        <Route path="/ai-bots/:id" component={BotDetail} />
        <Route path="/wallet" component={WalletPage} />
        <Route path="/transaction-history" component={TransactionHistory} />
        <Route path="/trading-history" component={TradingHistory} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/support" component={Support} />
        <Route path="/account" component={Account} />
        <Route path="/settings" component={Settings} />
        <Route path="/kyc" component={KYC} />
        <Route path="/referral" component={Referral} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
