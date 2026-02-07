import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/layout/app-shell";
import { PublicLayout } from "@/components/layout/public-layout";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/lib/auth";

// Platform Pages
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

// Public Pages
import LandingPage from "@/pages/public/landing";
import AboutPage from "@/pages/public/about";
import PublicMarketsPage from "@/pages/public/markets";
import PublicCopyTradingPage from "@/pages/public/copy-trading";
import PublicAiBotsPage from "@/pages/public/ai-bots";
import AccountsPage from "@/pages/public/accounts-leverage";
import LegalPage from "@/pages/public/legal";
import ContactPage from "@/pages/public/contact";

// Auth Pages
import LoginPage from "@/pages/auth/login";
import SignupPage from "@/pages/auth/signup";
import ForgotPasswordPage from "@/pages/auth/forgot-password";

import AdminPanel from "@/pages/admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />

      {/* Admin Route */}
      <Route path="/admin" component={AdminPanel} />

      {/* Platform Routes */}
      <Route path="/platform/:any*">
        <AppShell>
          <Switch>
            <Route path="/platform/dashboard" component={Dashboard} />
            <Route path="/platform/markets" component={Markets} />
            <Route path="/platform/trade/:symbol" component={Trade} />
            <Route path="/platform/copy-trading" component={CopyTrading} />
            <Route path="/platform/copy-trading/:id" component={TraderDetail} />
            <Route path="/platform/ai-bots" component={AIBots} />
            <Route path="/platform/ai-bots/:id" component={BotDetail} />
            <Route path="/platform/wallet" component={WalletPage} />
            <Route path="/platform/transaction-history" component={TransactionHistory} />
            <Route path="/platform/trading-history" component={TradingHistory} />
            <Route path="/platform/notifications" component={Notifications} />
            <Route path="/platform/support" component={Support} />
            <Route path="/platform/account" component={Account} />
            <Route path="/platform/settings" component={Settings} />
            <Route path="/platform/kyc" component={KYC} />
            <Route path="/platform/referral" component={Referral} />
            <Route component={NotFound} />
          </Switch>
        </AppShell>
      </Route>

      {/* Public Routes */}
      <Route>
        <PublicLayout>
          <Switch>
            <Route path="/" component={LandingPage} />
            <Route path="/about" component={AboutPage} />
            <Route path="/markets" component={PublicMarketsPage} />
            <Route path="/copy-trading" component={PublicCopyTradingPage} />
            <Route path="/ai-bots" component={PublicAiBotsPage} />
            <Route path="/accounts-leverage" component={AccountsPage} />
            <Route path="/legal" component={LegalPage} />
            <Route path="/contact" component={ContactPage} />
            <Route component={NotFound} />
          </Switch>
        </PublicLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider attribute="class" defaultTheme="dark">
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
