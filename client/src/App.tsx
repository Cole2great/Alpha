import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/app-shell";
import { PublicLayout } from "@/components/layout/public-layout";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/lib/auth";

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
import BillingPage from "@/pages/billing";

import LandingPage from "@/pages/public/landing";
import AboutPage from "@/pages/public/about";
import PublicMarketsPage from "@/pages/public/markets";
import PublicCopyTradingPage from "@/pages/public/copy-trading";
import PublicAiBotsPage from "@/pages/public/ai-bots";
import AccountsPage from "@/pages/public/accounts-leverage";
import LegalPage from "@/pages/public/legal";
import ContactPage from "@/pages/public/contact";

import LoginPage from "@/pages/auth/login";
import SignupPage from "@/pages/auth/signup";
import ForgotPasswordPage from "@/pages/auth/forgot-password";

import AdminPanel from "@/pages/admin";
import NotFound from "@/pages/not-found";

function WithAppShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

function WithPublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />

      <Route path="/admin" component={AdminPanel} />

      <Route path="/platform/dashboard">{() => <WithAppShell><Dashboard /></WithAppShell>}</Route>
      <Route path="/platform/markets">{() => <WithAppShell><Markets /></WithAppShell>}</Route>
      <Route path="/platform/trade/:symbol">{() => <WithAppShell><Trade /></WithAppShell>}</Route>
      <Route path="/platform/copy-trading">{() => <WithAppShell><CopyTrading /></WithAppShell>}</Route>
      <Route path="/platform/copy-trading/:id">{() => <WithAppShell><TraderDetail /></WithAppShell>}</Route>
      <Route path="/platform/ai-bots">{() => <WithAppShell><AIBots /></WithAppShell>}</Route>
      <Route path="/platform/ai-bots/:id">{() => <WithAppShell><BotDetail /></WithAppShell>}</Route>
      <Route path="/platform/wallet">{() => <WithAppShell><WalletPage /></WithAppShell>}</Route>
      <Route path="/platform/transaction-history">{() => <WithAppShell><TransactionHistory /></WithAppShell>}</Route>
      <Route path="/platform/trading-history">{() => <WithAppShell><TradingHistory /></WithAppShell>}</Route>
      <Route path="/platform/notifications">{() => <WithAppShell><Notifications /></WithAppShell>}</Route>
      <Route path="/platform/support">{() => <WithAppShell><Support /></WithAppShell>}</Route>
      <Route path="/platform/account">{() => <WithAppShell><Account /></WithAppShell>}</Route>
      <Route path="/platform/settings">{() => <WithAppShell><Settings /></WithAppShell>}</Route>
      <Route path="/platform/kyc">{() => <WithAppShell><KYC /></WithAppShell>}</Route>
      <Route path="/platform/referral">{() => <WithAppShell><Referral /></WithAppShell>}</Route>
      <Route path="/platform/billing/:id">{() => <WithAppShell><BillingPage /></WithAppShell>}</Route>

      <Route path="/about">{() => <WithPublicLayout><AboutPage /></WithPublicLayout>}</Route>
      <Route path="/markets">{() => <WithPublicLayout><PublicMarketsPage /></WithPublicLayout>}</Route>
      <Route path="/copy-trading">{() => <WithPublicLayout><PublicCopyTradingPage /></WithPublicLayout>}</Route>
      <Route path="/ai-bots">{() => <WithPublicLayout><PublicAiBotsPage /></WithPublicLayout>}</Route>
      <Route path="/accounts-leverage">{() => <WithPublicLayout><AccountsPage /></WithPublicLayout>}</Route>
      <Route path="/legal">{() => <WithPublicLayout><LegalPage /></WithPublicLayout>}</Route>
      <Route path="/contact">{() => <WithPublicLayout><ContactPage /></WithPublicLayout>}</Route>
      <Route path="/">{() => <WithPublicLayout><LandingPage /></WithPublicLayout>}</Route>

      <Route>{() => <WithPublicLayout><NotFound /></WithPublicLayout>}</Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
