import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Wallet, Zap, Copy, Users, User, Shield, MessageCircle, Info, Clock, Bell } from "lucide-react";

export const USER = {
  name: "Alex Trader",
  avatar: "https://i.pravatar.cc/150?img=11",
  kycStatus: "verified",
  notifications: [
    { id: 1, title: "Deposit Successful", message: "Your deposit of 1000 USD has been credited.", time: "2h ago", read: false },
    { id: 2, title: "New Trade Opened", message: "Buy order for EURUSD executed at 1.0845.", time: "5h ago", read: true },
    { id: 3, title: "Verification Approved", message: "Your KYC documents have been verified.", time: "1d ago", read: true },
  ]
};

export const BALANCES = [
  {
    id: "wallet",
    label: "Wallet Balance",
    amount: 12450.50,
    currency: "USD",
    change: 0,
    icon: Wallet,
    color: "text-blue-500"
  },
  {
    id: "live",
    label: "Live Trading",
    amount: 5230.80,
    currency: "USD",
    change: 12.5,
    icon: Zap,
    color: "text-cyan-500"
  },
  {
    id: "copy",
    label: "Copy Trading",
    amount: 1500.00,
    currency: "USD",
    change: -2.3,
    icon: Copy,
    color: "text-purple-500"
  },
  {
    id: "bot",
    label: "AI Bot Balance",
    amount: 850.25,
    currency: "USD",
    change: 5.8,
    icon: Shield,
    color: "text-emerald-500"
  }
];

export const MARKETS = [
  { id: 1, symbol: "EURUSD", name: "Euro / US Dollar", price: 1.0845, change: 0.12, type: "Forex", data: [10, 15, 13, 18, 20, 25, 22] },
  { id: 2, symbol: "BTCUSD", name: "Bitcoin", price: 64250.00, change: -1.5, type: "Crypto", data: [50, 45, 48, 42, 40, 38, 41] },
  { id: 3, symbol: "XAUUSD", name: "Gold", price: 2350.10, change: 0.85, type: "Commodity", data: [20, 22, 24, 28, 30, 35, 38] },
  { id: 4, symbol: "US30", name: "US Wall St 30", price: 38500.20, change: 0.45, type: "Indices", data: [30, 32, 31, 35, 36, 38, 40] },
  { id: 5, symbol: "GBPUSD", name: "British Pound", price: 1.2650, change: -0.2, type: "Forex", data: [15, 14, 16, 15, 13, 12, 11] },
  { id: 6, symbol: "ETHUSD", name: "Ethereum", price: 3450.00, change: -2.1, type: "Crypto", data: [40, 38, 35, 32, 30, 28, 29] },
  { id: 7, symbol: "NVDA", name: "NVIDIA Corp", price: 950.00, change: 2.5, type: "Stocks", data: [50, 55, 60, 65, 70, 75, 80] },
  { id: 8, symbol: "TSLA", name: "Tesla Inc", price: 175.50, change: -0.8, type: "Stocks", data: [30, 28, 25, 24, 22, 20, 21] },
];

export const RECENT_TRANSACTIONS = [
  { id: 1, type: "Deposit", amount: 1000, date: "2023-05-10", status: "Completed" },
  { id: 2, type: "Trade", amount: -50, date: "2023-05-09", status: "Completed" },
  { id: 3, type: "Withdrawal", amount: 200, date: "2023-05-08", status: "Pending" },
  { id: 4, type: "Copy Fees", amount: 15.50, date: "2023-05-07", status: "Completed" },
];

export const COPY_TRADERS = [
  { id: 1, name: "ForexKing", avatar: "https://i.pravatar.cc/150?img=3", return: 45.2, copiers: 1250, risk: "Medium" },
  { id: 2, name: "CryptoWhale", avatar: "https://i.pravatar.cc/150?img=5", return: 128.5, copiers: 3400, risk: "High" },
  { id: 3, name: "SafeHaven", avatar: "https://i.pravatar.cc/150?img=8", return: 12.8, copiers: 850, risk: "Low" },
];

export const AI_BOTS = [
  { id: 1, name: "AlphaBot Pro", description: "Advanced HFT strategy for major pairs", return: 89.4, accuracy: 92, risk: "Low" },
  { id: 2, name: "Neural Scalper", description: "Neural network based scalping bot", return: 156.2, accuracy: 88, risk: "High" },
  { id: 3, name: "Delta Hedger", description: "Market neutral crypto strategy", return: 42.5, accuracy: 95, risk: "Medium" },
];

export const TRADING_HISTORY = [
  { id: 1, symbol: "EURUSD", side: "Buy", lot: 0.1, open: 1.0820, close: 1.0845, pnl: 25.0, status: "Closed", date: "2023-05-10" },
  { id: 2, symbol: "BTCUSD", side: "Sell", lot: 0.05, open: 65200, close: 64250, pnl: 47.5, status: "Closed", date: "2023-05-09" },
  { id: 3, symbol: "XAUUSD", side: "Buy", lot: 0.01, open: 2340, close: 2350, pnl: 10.0, status: "Closed", date: "2023-05-08" },
];
