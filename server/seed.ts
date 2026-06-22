import { db } from "./db";
import {
  users,
  balances,
  instruments,
  positions,
  trades,
  transactions,
  copyTraders,
  copySubscriptions,
  aiBots,
  botSubscriptions,
  notifications,
  supportTickets,
  supportMessages,
  refreshTokens,
} from "@shared/schema";
import bcrypt from "bcryptjs";

(async () => {
  try {
    console.log("🌱 Starting database seed...\n");

    console.log("Clearing existing data...");
    await db.delete(supportMessages);
    await db.delete(supportTickets);
    await db.delete(notifications);
    await db.delete(botSubscriptions);
    await db.delete(copySubscriptions);
    await db.delete(trades);
    await db.delete(positions);
    await db.delete(transactions);
    await db.delete(balances);
    await db.delete(refreshTokens);
    await db.delete(aiBots);
    await db.delete(copyTraders);
    await db.delete(instruments);
    await db.delete(users);
    console.log("✅ All existing data cleared.\n");

    const adminPassword = await bcrypt.hash("Admin@1234", 10);
    const demoPassword = await bcrypt.hash("demo123", 10);

    const [adminUser] = await db
      .insert(users)
      .values({
        email: "admin@alphamarkets.com",
        password: adminPassword,
        firstName: "Admin",
        lastName: "User",
        role: "admin",
        kycStatus: "approved",
        isActive: true,
      })
      .returning();

    const [demoUser] = await db
      .insert(users)
      .values({
        email: "demo@alphamarkets.com",
        password: demoPassword,
        firstName: "Alex",
        lastName: "Trader",
        role: "user",
        kycStatus: "approved",
      })
      .returning();

    console.log(`✅ Created admin user: ${adminUser.email}`);
    console.log(`✅ Created demo user: ${demoUser.email}\n`);

    await db.insert(balances).values([
      { userId: adminUser.id, type: "wallet", amount: "100000" },
      { userId: adminUser.id, type: "live", amount: "0" },
      { userId: adminUser.id, type: "copy", amount: "0" },
      { userId: adminUser.id, type: "bot", amount: "0" },
      { userId: demoUser.id, type: "wallet", amount: "12450.50" },
      { userId: demoUser.id, type: "live", amount: "5230.80" },
      { userId: demoUser.id, type: "copy", amount: "1500" },
      { userId: demoUser.id, type: "bot", amount: "850.25" },
    ]);
    console.log("✅ Created balances for both users.\n");

    const insertedInstruments = await db
      .insert(instruments)
      .values([
        { symbol: "EURUSD", name: "Euro / US Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "GBPUSD", name: "British Pound / US Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "USDJPY", name: "US Dollar / Japanese Yen", type: "forex", contractSize: "100000", pipSize: "0.01" },
        { symbol: "AUDUSD", name: "Australian Dollar / US Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "USDCAD", name: "US Dollar / Canadian Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "NZDUSD", name: "New Zealand Dollar / US Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "USDCHF", name: "US Dollar / Swiss Franc", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "EURGBP", name: "Euro / British Pound", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "EURJPY", name: "Euro / Japanese Yen", type: "forex", contractSize: "100000", pipSize: "0.01" },
        { symbol: "GBPJPY", name: "British Pound / Japanese Yen", type: "forex", contractSize: "100000", pipSize: "0.01" },
        { symbol: "AUDJPY", name: "Australian Dollar / Japanese Yen", type: "forex", contractSize: "100000", pipSize: "0.01" },
        { symbol: "EURAUD", name: "Euro / Australian Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "EURCHF", name: "Euro / Swiss Franc", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "GBPAUD", name: "British Pound / Australian Dollar", type: "forex", contractSize: "100000", pipSize: "0.0001" },
        { symbol: "CADJPY", name: "Canadian Dollar / Japanese Yen", type: "forex", contractSize: "100000", pipSize: "0.01" },
        { symbol: "BTCUSD", name: "Bitcoin / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.01" },
        { symbol: "ETHUSD", name: "Ethereum / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.01" },
        { symbol: "SOLUSD", name: "Solana / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.01" },
        { symbol: "XRPUSD", name: "Ripple / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.0001" },
        { symbol: "DOGEUSD", name: "Dogecoin / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.00001" },
        { symbol: "ADAUSD", name: "Cardano / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.0001" },
        { symbol: "DOTUSD", name: "Polkadot / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.01" },
        { symbol: "BNBUSD", name: "Binance Coin / US Dollar", type: "crypto", contractSize: "1", pipSize: "0.01" },
        { symbol: "XAUUSD", name: "Gold", type: "commodity", contractSize: "100", pipSize: "0.01" },
        { symbol: "XAGUSD", name: "Silver", type: "commodity", contractSize: "5000", pipSize: "0.001" },
        { symbol: "USOIL", name: "Crude Oil WTI", type: "commodity", contractSize: "1000", pipSize: "0.01" },
        { symbol: "US30", name: "US Wall St 30", type: "indices", contractSize: "1", pipSize: "0.01" },
        { symbol: "SPX500", name: "S&P 500 Index", type: "indices", contractSize: "1", pipSize: "0.01" },
        { symbol: "NAS100", name: "NASDAQ 100 Index", type: "indices", contractSize: "1", pipSize: "0.01" },
        { symbol: "UK100", name: "FTSE 100 Index", type: "indices", contractSize: "1", pipSize: "0.01" },
        { symbol: "GER40", name: "DAX 40 Index", type: "indices", contractSize: "1", pipSize: "0.01" },
        { symbol: "NVDA", name: "NVIDIA Corp", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "TSLA", name: "Tesla Inc", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "AAPL", name: "Apple Inc", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "GOOGL", name: "Alphabet Inc", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "MSFT", name: "Microsoft Corp", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "AMZN", name: "Amazon.com Inc", type: "stocks", contractSize: "1", pipSize: "0.01" },
        { symbol: "META", name: "Meta Platforms Inc", type: "stocks", contractSize: "1", pipSize: "0.01" },
      ])
      .returning();
    console.log(`✅ Created ${insertedInstruments.length} instruments.\n`);

    const insertedTraders = await db
      .insert(copyTraders)
      .values([
        {
          name: "ForexKing",
          avatar: "https://i.pravatar.cc/150?img=3",
          description: "Expert forex trader specializing in major pairs with 10+ years experience",
          totalReturn: "45.2",
          totalCopiers: 1250,
          riskLevel: "medium",
          winRate: "72",
        },
        {
          name: "CryptoWhale",
          avatar: "https://i.pravatar.cc/150?img=5",
          description: "Cryptocurrency specialist focusing on BTC and ETH momentum strategies",
          totalReturn: "128.5",
          totalCopiers: 3400,
          riskLevel: "high",
          winRate: "65",
        },
        {
          name: "SafeHaven",
          avatar: "https://i.pravatar.cc/150?img=8",
          description: "Conservative trader with consistent returns using hedging strategies",
          totalReturn: "12.8",
          totalCopiers: 850,
          riskLevel: "low",
          winRate: "85",
        },
      ])
      .returning();
    console.log(`✅ Created ${insertedTraders.length} copy traders.\n`);

    const insertedBots = await db
      .insert(aiBots)
      .values([
        {
          name: "AlphaBot Pro",
          description: "Advanced HFT strategy for major pairs with multi-timeframe analysis and smart order routing",
          strategy: "High-frequency momentum",
          totalReturn: "89.4",
          accuracy: "92",
          riskLevel: "low",
          totalSubscribers: 4820,
        },
        {
          name: "Neural Scalper",
          description: "Neural network based scalping bot optimized for volatile market conditions",
          strategy: "AI-driven scalping",
          totalReturn: "156.2",
          accuracy: "88",
          riskLevel: "high",
          totalSubscribers: 2340,
        },
        {
          name: "Delta Hedger",
          description: "Market neutral crypto strategy using advanced hedging algorithms across correlated pairs",
          strategy: "Delta-neutral hedging",
          totalReturn: "42.5",
          accuracy: "95",
          riskLevel: "medium",
          totalSubscribers: 3105,
        },
        {
          name: "Quantum Trend",
          description: "Quantum-inspired trend following algorithm for forex and indices with adaptive risk management",
          strategy: "Trend following",
          totalReturn: "127.8",
          accuracy: "85",
          riskLevel: "medium",
          totalSubscribers: 1870,
        },
        {
          name: "GridMaster AI",
          description: "Automated grid trading bot that profits from range-bound markets across all asset classes",
          strategy: "Grid trading",
          totalReturn: "64.3",
          accuracy: "91",
          riskLevel: "low",
          totalSubscribers: 5630,
        },
      ])
      .returning();
    console.log(`✅ Created ${insertedBots.length} AI bots.\n`);

    const insertedNotifications = await db
      .insert(notifications)
      .values([
        {
          userId: demoUser.id,
          title: "Welcome to Alpha Markets",
          message: "Your account has been created successfully. Start trading today!",
          type: "system",
        },
        {
          userId: demoUser.id,
          title: "KYC Approved",
          message: "Your identity verification has been approved.",
          type: "info",
        },
        {
          userId: demoUser.id,
          title: "Deposit Successful",
          message: "Your deposit of $10,000 has been credited to your wallet.",
          type: "deposit",
        },
      ])
      .returning();
    console.log(`✅ Created ${insertedNotifications.length} notifications for demo user.\n`);

    console.log("=".repeat(50));
    console.log("📊 Seed Summary:");
    console.log(`   Users: 2 (admin + demo)`);
    console.log(`   Balances: 8 (4 per user)`);
    console.log(`   Instruments: ${insertedInstruments.length}`);
    console.log(`   Copy Traders: ${insertedTraders.length}`);
    console.log(`   AI Bots: ${insertedBots.length}`);
    console.log(`   Notifications: ${insertedNotifications.length}`);
    console.log("=".repeat(50));
    console.log("\n🎉 Database seeded successfully!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
})();
