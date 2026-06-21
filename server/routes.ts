import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import {
  authMiddleware,
  adminMiddleware,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  verifyAccessToken,
} from "./auth";
import bcrypt from "bcryptjs";
import Decimal from "decimal.js";
import {
  insertUserSchema,
  insertInstrumentSchema,
  insertCopyTraderSchema,
  insertAiBotSchema,
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
});

const TWELVE_DATA_SYMBOL_MAP: Record<string, string> = {
  // Forex pairs — all available on free tier
  EURUSD: "EUR/USD",
  GBPUSD: "GBP/USD",
  USDJPY: "USD/JPY",
  AUDUSD: "AUD/USD",
  USDCAD: "USD/CAD",
  NZDUSD: "NZD/USD",
  USDCHF: "USD/CHF",
  EURGBP: "EUR/GBP",
  EURJPY: "EUR/JPY",
  GBPJPY: "GBP/JPY",
  AUDJPY: "AUD/JPY",
  EURAUD: "EUR/AUD",
  EURCHF: "EUR/CHF",
  GBPAUD: "GBP/AUD",
  CADJPY: "CAD/JPY",
  // Crypto — available on free tier
  BTCUSD: "BTC/USD",
  ETHUSD: "ETH/USD",
  SOLUSD: "SOL/USD",
  XRPUSD: "XRP/USD",
  DOGEUSD: "DOGE/USD",
  ADAUSD: "ADA/USD",
  DOTUSD: "DOT/USD",
  BNBUSD: "BNB/USD",
  // Commodities — XAU/XAG available on free tier; USOIL uses CL futures
  XAUUSD: "XAU/USD",
  XAGUSD: "XAG/USD",
  USOIL: "CL",
  // Stocks — available on free tier by ticker
  NVDA: "NVDA",
  TSLA: "TSLA",
  AAPL: "AAPL",
  GOOGL: "GOOGL",
  MSFT: "MSFT",
  AMZN: "AMZN",
  META: "META",
  // NOTE: Indices (US30, SPX500, NAS100, UK100, GER40) are NOT available on the
  // Twelve Data free tier. They are handled by SIMULATED_ONLY_SYMBOLS below.
};

const priceCache: Map<string, { price: number; timestamp: number }> = new Map();
// API symbols: cache 60s so we stay well within the 8 credits/min free-tier limit.
// Simulated symbols: cache 5s so prices appear to "move" on the UI.
const CACHE_TTL_API_MS  = 60_000;
const CACHE_TTL_SIM_MS  =  5_000;

// Indices are NOT available on the Twelve Data free tier — simulate them.
const SIMULATED_ONLY_SYMBOLS = new Set([
  "US30", "SPX500", "NAS100", "UK100", "GER40",
]);

// Realistic current base prices used for simulation fallback.
// Forex/crypto/stock values sourced from live API tests; indices are estimates.
const BASE_PRICES: Record<string, number> = {
  // Forex (live as of June 2025)
  EURUSD: 1.1605, GBPUSD: 1.3423, USDJPY: 159.97, AUDUSD: 0.6450,
  USDCAD: 1.3850, NZDUSD: 0.5950, USDCHF: 0.8950, EURGBP: 0.8650,
  EURJPY: 185.60, GBPJPY: 214.80, AUDJPY: 103.20, EURAUD: 1.7980,
  EURCHF: 1.0380, GBPAUD: 2.0810, CADJPY: 115.60,
  // Crypto
  BTCUSD: 64580, ETHUSD: 2480, SOLUSD: 195, XRPUSD: 2.55,
  DOGEUSD: 0.185, ADAUSD: 0.75, DOTUSD: 6.50, BNBUSD: 640,
  // Commodities
  XAUUSD: 4470, XAGUSD: 32.50, USOIL: 84.86,
  // Indices (simulated only — free tier unavailable)
  US30: 44500, SPX500: 5900, NAS100: 21200, UK100: 8650, GER40: 23500,
  // Stocks
  NVDA: 214, TSLA: 423, AAPL: 210, GOOGL: 175, MSFT: 430, AMZN: 205, META: 550,
};

function toTwelveDataSymbol(symbol: string): string {
  return TWELVE_DATA_SYMBOL_MAP[symbol] || symbol;
}

function simulatedPrice(symbol: string): number {
  const base = BASE_PRICES[symbol] ?? 100;
  return base * (1 + (Math.random() - 0.5) * 0.001); // ±0.05% random walk
}

async function fetchPrice(symbol: string): Promise<number> {
  // Indices are not on the free tier — always simulate them.
  if (SIMULATED_ONLY_SYMBOLS.has(symbol)) {
    const cached = priceCache.get(symbol);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_SIM_MS) {
      return cached.price;
    }
    const price = simulatedPrice(symbol);
    priceCache.set(symbol, { price, timestamp: Date.now() });
    return price;
  }

  // For real API symbols use a 60-second cache to stay within the
  // 8 credits/minute free-tier rate limit.
  const cached = priceCache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_API_MS) {
    return cached.price;
  }

  try {
    const apiKey = process.env.TWELVEDATA_API_KEY;
    if (!apiKey) throw new Error("TWELVEDATA_API_KEY not set");

    const tdSymbol = toTwelveDataSymbol(symbol);
    const res = await fetch(
      `https://api.twelvedata.com/price?symbol=${encodeURIComponent(tdSymbol)}&apikey=${apiKey}`,
      { signal: AbortSignal.timeout(8000) }
    );
    const data = await res.json() as { price?: string; message?: string; code?: number; status?: string };

    if (data.price) {
      const price = parseFloat(data.price);
      priceCache.set(symbol, { price, timestamp: Date.now() });
      return price;
    }

    if (data.code || data.status === "error") {
      console.warn(`[TwelveData] API error for ${symbol} (${tdSymbol}): ${data.message}`);
    }
    throw new Error(data.message || "No price returned");
  } catch (err: any) {
    // On any failure fall back to a short-lived simulated price so the UI
    // still shows a plausible, slowly-moving value.
    console.warn(`[TwelveData] Fallback for ${symbol}: ${err.message}`);
    const price = simulatedPrice(symbol);
    priceCache.set(symbol, { price, timestamp: Date.now() - (CACHE_TTL_API_MS - CACHE_TTL_SIM_MS) });
    return price;
  }
}

/**
 * Calculates PnL in USD for a position.
 *
 * Formula:
 *   raw PnL = priceDiff × lotSize × contractSize
 *
 * For JPY-quoted pairs (symbol ends with "JPY"), the raw result is in JPY.
 * Convert to USD by dividing by the current/exit price.
 */
function calculatePnl(
  side: string,
  entryPrice: Decimal,
  exitPrice: Decimal,
  lotSize: Decimal,
  contractSize: Decimal,
  symbol: string
): Decimal {
  const priceDiff = side === "buy"
    ? exitPrice.minus(entryPrice)
    : entryPrice.minus(exitPrice);

  const rawPnl = priceDiff.mul(lotSize).mul(contractSize);

  // JPY-quoted pairs: raw PnL is in JPY → divide by exit price to get USD
  if (symbol.toUpperCase().endsWith("JPY") && exitPrice.gt(0)) {
    return rawPnl.div(exitPrice);
  }

  return rawPnl;
}

// ─── WS HELPERS (module-level, set after wss is created) ──────────────────────
let _wss: WebSocketServer | null = null;

function sendToUserId(userId: string, data: object) {
  if (!_wss) return;
  _wss.clients.forEach((client) => {
    if ((client as any).userId === userId && client.readyState === 1)
      client.send(JSON.stringify(data));
  });
}

function sendToAdmins(data: object) {
  if (!_wss) return;
  _wss.clients.forEach((client) => {
    if ((client as any).isAdmin && client.readyState === 1)
      client.send(JSON.stringify(data));
  });
}

async function pushNotifToUser(userId: string, notifData: Parameters<typeof storage.createNotification>[0]) {
  const notif = await storage.createNotification(notifData);
  const all = await storage.getNotifications(userId);
  const unread = all.filter((n) => !n.isRead).length;
  sendToUserId(userId, { type: "notification", notification: notif, unread });
  return notif;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  const express = await import("express");
  app.use("/uploads", express.default.static(uploadsDir));

  try {
    const existingWallets = await storage.getDepositWallets(false);
    if (existingWallets.length === 0) {
      const defaults = [
        { symbol: "BTC", name: "Bitcoin", network: "Mainnet", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", iconUrl: "https://cryptologos.cc/logos/bitcoin-btc-logo.png", sortOrder: 1 },
        { symbol: "ETH", name: "Ethereum", network: "ERC20", address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", iconUrl: "https://cryptologos.cc/logos/ethereum-eth-logo.png", sortOrder: 2 },
        { symbol: "USDT", name: "Tether", network: "TRC20", address: "T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWWB", iconUrl: "https://cryptologos.cc/logos/tether-usdt-logo.png", sortOrder: 3 },
        { symbol: "BNB", name: "BNB", network: "BEP20", address: "bnb1grpf0955u0933vcxps776m92s59z066t6hk4a6", iconUrl: "https://cryptologos.cc/logos/bnb-bnb-logo.png", sortOrder: 4 },
        { symbol: "SOL", name: "Solana", network: "Mainnet", address: "HN7cABqLp46W1G1YvD", iconUrl: "https://cryptologos.cc/logos/solana-sol-logo.png", sortOrder: 5 },
      ];
      for (const w of defaults) {
        await storage.createDepositWallet(w as any);
      }
    }
  } catch (e) {
    console.error("Failed to bootstrap deposit wallets:", e);
  }

  app.post("/api/upload", authMiddleware, upload.single("file"), (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl, filename: req.file.filename });
  });

  // ─── AUTH ROUTES ───────────────────────────────────────────────

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        email: z.string().email(),
        password: z.string().min(6),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        phone: z.string().optional(),
        country: z.string().optional(),
        address: z.string().optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      const { email, password, firstName, lastName, phone, country, address } = parsed.data;

      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone: phone || null,
        country: country || null,
        address: address || null,
      });

      await storage.initializeBalances(user.id);

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      await storage.createRefreshToken({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      await storage.createNotification({
        userId: user.id,
        title: "Welcome to AlphaTradeFX",
        message: "Your account has been created successfully. Start trading now!",
        type: "info",
      });

      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword, accessToken, refreshToken });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        email: z.string().email(),
        password: z.string(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input" });
      }
      const { email, password } = parsed.data;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "Account deactivated" });
      }

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      await storage.createRefreshToken({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, accessToken, refreshToken });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/auth/refresh", async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token required" });
      }

      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      const storedToken = await storage.getRefreshToken(refreshToken);
      if (!storedToken) {
        return res.status(401).json({ message: "Refresh token not found" });
      }

      if (new Date(storedToken.expiresAt) < new Date()) {
        await storage.deleteRefreshToken(refreshToken);
        return res.status(401).json({ message: "Refresh token expired" });
      }

      await storage.deleteRefreshToken(refreshToken);

      const newAccessToken = generateAccessToken(decoded.userId);
      const newRefreshToken = generateRefreshToken(decoded.userId);

      await storage.createRefreshToken({
        userId: decoded.userId,
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/auth/logout", async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await storage.deleteRefreshToken(refreshToken);
      }
      res.json({ message: "Logged out" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── USER ROUTES ───────────────────────────────────────────────

  app.get("/api/user/profile", authMiddleware, async (req: Request, res: Response) => {
    res.json(req.user);
  });

  app.patch("/api/user/profile", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { firstName, lastName, phone, country } = req.body;
      const updated = await storage.updateUser(req.user.id, {
        firstName,
        lastName,
        phone,
        country,
      });
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = updated;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/user/change-password", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({ message: "Invalid input. New password must be at least 8 characters." });
      }
      const user = await storage.getUserById(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      const bcryptjs = await import("bcryptjs");
      const valid = await bcryptjs.compare(currentPassword, user.password);
      if (!valid) return res.status(400).json({ message: "Current password is incorrect" });
      const hashed = await bcryptjs.hash(newPassword, 12);
      await storage.updateUser(req.user.id, { password: hashed });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/user/balances", authMiddleware, async (req: Request, res: Response) => {
    try {
      const userBalances = await storage.getBalances(req.user.id);
      res.json(userBalances);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/user/notifications", authMiddleware, async (req: Request, res: Response) => {
    try {
      const notifs = await storage.getNotifications(req.user.id);
      res.json(notifs);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/user/notifications/:id/read", authMiddleware, async (req: Request, res: Response) => {
    try {
      await storage.markNotificationRead(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/user/notifications/read-all", authMiddleware, async (req: Request, res: Response) => {
    try {
      await storage.markAllNotificationsRead(req.user.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── BILLING ROUTES (USER) ─────────────────────────────────────
  app.get("/api/user/billing/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const billing = await storage.getBilling(parseInt(req.params.id));
      if (!billing || billing.userId !== req.user.id) {
        return res.status(404).json({ message: "Billing not found" });
      }
      res.json(billing);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/user/billings", authMiddleware, async (req: Request, res: Response) => {
    try {
      const list = await storage.getUserBillings(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/user/billing/:id/pay", authMiddleware, async (req: Request, res: Response) => {
    try {
      const billing = await storage.getBilling(parseInt(req.params.id));
      if (!billing || billing.userId !== req.user.id) {
        return res.status(404).json({ message: "Billing not found" });
      }
      if (billing.status === "paid") {
        return res.status(400).json({ message: "Billing already paid" });
      }
      if (billing.status === "under_review") {
        return res.status(400).json({ message: "Payment already submitted and is under review" });
      }
      // Store payment details in description for internal reference
      const { method, cryptoSymbol, txHash, proofImageUrl } = req.body;
      const paymentNote = `\n\n[Payment Submitted]\nMethod: ${method || "unknown"}${cryptoSymbol ? `\nCrypto: ${cryptoSymbol}` : ""}${txHash ? `\nTx Hash: ${txHash}` : ""}${proofImageUrl ? `\nProof: ${proofImageUrl}` : ""}`;
      const updated = await storage.updateBilling(billing.id, {
        status: "under_review",
        description: (billing.description || "") + paymentNote,
      });
      await pushNotifToUser(req.user.id, {
        userId: req.user.id,
        title: "Payment Processing",
        message: `Your payment of $${parseFloat(billing.amount).toFixed(2)} for "${billing.title}" is being processed. You will be notified once it is confirmed.`,
        type: "info",
      });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── BILLING ROUTES (ADMIN) ───────────────────────────────────
  app.get("/api/admin/billing", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const list = await storage.getAllBillings();
      const users = await storage.getAllUsers();
      const userMap: Record<string, any> = {};
      users.forEach((u) => { userMap[u.id] = u; });
      const enriched = list.map((b) => ({ ...b, user: userMap[b.userId] }));
      res.json(enriched);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/billing/:id/approve", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const billing = await storage.getBilling(parseInt(req.params.id));
      if (!billing) return res.status(404).json({ message: "Billing not found" });
      if (billing.status !== "under_review") {
        return res.status(400).json({ message: "Billing is not under review" });
      }
      const updated = await storage.updateBilling(billing.id, {
        status: "paid",
        paidAt: new Date(),
      });
      await pushNotifToUser(billing.userId, {
        userId: billing.userId,
        title: "Payment Successful",
        message: `Your payment of $${parseFloat(billing.amount).toFixed(2)} for "${billing.title}" has been confirmed. Thank you!`,
        type: "success",
      });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/billing/:id/reject", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const billing = await storage.getBilling(parseInt(req.params.id));
      if (!billing) return res.status(404).json({ message: "Billing not found" });
      if (billing.status !== "under_review") {
        return res.status(400).json({ message: "Billing is not under review" });
      }
      const { reason } = req.body;
      const updated = await storage.updateBilling(billing.id, { status: "pending" });
      await pushNotifToUser(billing.userId, {
        userId: billing.userId,
        title: "Payment Not Confirmed",
        message: `Your payment for "${billing.title}" could not be confirmed.${reason ? ` ${reason}` : ""} Please resubmit your payment details.`,
        type: "warning",
        relatedId: billing.id,
      });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/billing", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        userId: z.string().min(1),
        title: z.string().min(1),
        description: z.string().optional(),
        amount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, "Amount must be positive"),
      });
      const body = schema.parse(req.body);
      const user = await storage.getUser(body.userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const billing = await storage.createBilling({
        userId: body.userId,
        title: body.title,
        description: body.description || null,
        amount: parseFloat(body.amount).toFixed(2),
        status: "pending",
      });

      await pushNotifToUser(body.userId, {
        userId: body.userId,
        title: `Billing: ${body.title}`,
        message: body.description
          ? `${body.description}\n\nAmount due: $${parseFloat(body.amount).toFixed(2)}`
          : `You have a new billing of $${parseFloat(body.amount).toFixed(2)}.`,
        type: "billing",
        relatedId: billing.id,
      });

      res.json(billing);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid request" });
    }
  });

  app.post("/api/user/kyc", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { documentUrl, employmentStatus, monthlyIncome } = req.body;
      if (!documentUrl) {
        return res.status(400).json({ message: "Document URL required" });
      }
      const updated = await storage.updateUser(req.user.id, {
        kycStatus: "pending",
        kycDocumentUrl: documentUrl,
        ...(employmentStatus ? { employmentStatus } : {}),
        ...(monthlyIncome ? { monthlyIncome } : {}),
      });
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.createNotification({
        userId: req.user.id,
        title: "KYC Submitted",
        message: "Your KYC documents have been submitted for review.",
        type: "info",
      });

      const { password: _, ...userWithoutPassword } = updated;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── INSTRUMENT / MARKET ROUTES ────────────────────────────────

  app.get("/api/instruments", authMiddleware, async (_req: Request, res: Response) => {
    try {
      const list = await storage.getInstruments();
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/instruments/:symbol", authMiddleware, async (req: Request, res: Response) => {
    try {
      const instrument = await storage.getInstrumentBySymbol(req.params.symbol);
      if (!instrument) {
        return res.status(404).json({ message: "Instrument not found" });
      }
      res.json(instrument);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/prices/:symbol", authMiddleware, async (req: Request, res: Response) => {
    try {
      const symbol = req.params.symbol;
      const price = await fetchPrice(symbol);
      res.json({ symbol, price });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/prices", authMiddleware, async (req: Request, res: Response) => {
    try {
      const symbolsParam = req.query.symbols as string;
      if (!symbolsParam) {
        return res.status(400).json({ message: "symbols query parameter required" });
      }
      const symbols = symbolsParam.split(",").map(s => s.trim()).filter(Boolean);
      const prices: Record<string, number> = {};
      await Promise.all(
        symbols.map(async (symbol) => {
          try {
            prices[symbol] = await fetchPrice(symbol);
          } catch {
            prices[symbol] = 0;
          }
        })
      );
      res.json(prices);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── TRADING ROUTES ────────────────────────────────────────────

  app.post("/api/trading/open", authMiddleware, async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        symbol: z.string(),
        side: z.enum(["buy", "sell"]),
        lotSize: z.number().positive(),
        stopLoss: z.number().optional(),
        takeProfit: z.number().optional(),
        accountType: z.enum(["live", "copy", "bot"]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      const { symbol, side, lotSize, stopLoss, takeProfit, accountType } = parsed.data;

      const instrument = await storage.getInstrumentBySymbol(symbol);
      if (!instrument) {
        return res.status(404).json({ message: "Instrument not found" });
      }

      // Validate lot size against instrument limits
      const minLot = new Decimal(instrument.minLot || "0.01");
      const maxLot = new Decimal(instrument.maxLot || "100");
      const lotSizeDecimal = new Decimal(lotSize);
      if (lotSizeDecimal.lt(minLot) || lotSizeDecimal.gt(maxLot)) {
        return res.status(400).json({
          message: `Lot size must be between ${minLot.toFixed(2)} and ${maxLot.toFixed(2)}`,
        });
      }

      const currentPrice = await fetchPrice(symbol);
      const contractSize = new Decimal(instrument.contractSize || "100000");
      const leverage = new Decimal("1000");
      const margin = lotSizeDecimal.mul(contractSize).mul(currentPrice).div(leverage);

      const balance = await storage.getBalance(req.user.id, accountType);
      if (!balance || new Decimal(balance.amount).lt(margin)) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const newBalance = new Decimal(balance.amount).minus(margin).toString();
      await storage.updateBalance(req.user.id, accountType, newBalance);

      const position = await storage.createPosition({
        userId: req.user.id,
        instrumentId: instrument.id,
        symbol,
        side,
        lotSize: lotSize.toString(),
        entryPrice: currentPrice.toString(),
        currentPrice: currentPrice.toString(),
        stopLoss: stopLoss?.toString(),
        takeProfit: takeProfit?.toString(),
        status: "open",
        accountType,
      });

      await storage.createTransaction({
        userId: req.user.id,
        type: "margin",
        amount: margin.toString(),
        balanceType: accountType,
        status: "completed",
        description: `Margin for ${side} ${lotSize} ${symbol}`,
      });

      await storage.createNotification({
        userId: req.user.id,
        title: "Position Opened",
        message: `${side.toUpperCase()} ${lotSize} ${symbol} at ${currentPrice}`,
        type: "trade",
      });

      res.status(201).json(position);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/trading/close/:positionId", authMiddleware, async (req: Request, res: Response) => {
    try {
      const positionId = parseInt(req.params.positionId);
      const position = await storage.getPosition(positionId);
      if (!position) {
        return res.status(404).json({ message: "Position not found" });
      }
      if (position.userId !== req.user.id) {
        return res.status(403).json({ message: "Not your position" });
      }
      if (position.status !== "open") {
        return res.status(400).json({ message: "Position already closed" });
      }

      const exitPrice = await fetchPrice(position.symbol);
      const instrument = await storage.getInstrument(position.instrumentId);
      const contractSize = new Decimal(instrument?.contractSize || "100000");
      const lotSize = new Decimal(position.lotSize);
      const entryPrice = new Decimal(position.entryPrice);
      const exitPriceDecimal = new Decimal(exitPrice);

      // Use shared calculatePnl helper (handles JPY conversion automatically)
      const pnl = calculatePnl(position.side, entryPrice, exitPriceDecimal, lotSize, contractSize, position.symbol);

      const closedPosition = await storage.updatePosition(positionId, {
        status: "closed",
        closedAt: new Date(),
        pnl: pnl.toString(),
        currentPrice: exitPrice.toString(),
      });

      await storage.createTrade({
        userId: req.user.id,
        positionId,
        symbol: position.symbol,
        side: position.side,
        lotSize: position.lotSize,
        entryPrice: position.entryPrice,
        exitPrice: exitPrice.toString(),
        pnl: pnl.toString(),
        accountType: position.accountType,
        openedAt: position.openedAt,
        closedAt: new Date(),
      });

      const leverage = new Decimal("1000");
      const margin = lotSize.mul(contractSize).mul(entryPrice).div(leverage);
      const balance = await storage.getBalance(req.user.id, position.accountType);
      if (balance) {
        const newBalance = new Decimal(balance.amount).plus(margin).plus(pnl).toString();
        await storage.updateBalance(req.user.id, position.accountType, newBalance);
      }

      await storage.createTransaction({
        userId: req.user.id,
        type: "pnl",
        amount: pnl.toString(),
        balanceType: position.accountType,
        status: "completed",
        description: `PnL for ${position.side} ${position.lotSize} ${position.symbol}`,
      });

      await storage.createNotification({
        userId: req.user.id,
        title: "Position Closed",
        message: `${position.side.toUpperCase()} ${position.lotSize} ${position.symbol} closed. PnL: ${pnl.toFixed(2)}`,
        type: "trade",
      });

      res.json(closedPosition);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/trading/positions", authMiddleware, async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string | undefined;
      const list = await storage.getPositions(req.user.id, status);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/trading/positions/:accountType", authMiddleware, async (req: Request, res: Response) => {
    try {
      const list = await storage.getPositionsByAccount(req.user.id, req.params.accountType);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/trading/history", authMiddleware, async (req: Request, res: Response) => {
    try {
      const list = await storage.getTrades(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── FINANCE ROUTES ────────────────────────────────────────────

  app.post("/api/finance/deposit", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { amount, method, proofImageUrl, transactionHash, walletAddress } = req.body;
      if (!amount || new Decimal(amount).lte(0)) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const transaction = await storage.createTransaction({
        userId: req.user.id,
        type: "deposit",
        amount: new Decimal(amount).toString(),
        balanceType: "wallet",
        status: "pending",
        description: method ? `Deposit via ${method}` : "Deposit request",
        proofImageUrl: proofImageUrl || null,
        transactionHash: transactionHash || null,
        walletAddress: walletAddress || null,
        method: method || null,
      });

      await storage.createNotification({
        userId: req.user.id,
        title: "Deposit Request",
        message: `Deposit of $${amount} via ${method || "crypto"} submitted for approval`,
        type: "finance",
      });

      res.status(201).json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/finance/withdraw", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { amount, method, walletAddress } = req.body;
      if (!amount || new Decimal(amount).lte(0)) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const balance = await storage.getBalance(req.user.id, "wallet");
      if (!balance || new Decimal(balance.amount).lt(new Decimal(amount))) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const transaction = await storage.createTransaction({
        userId: req.user.id,
        type: "withdrawal",
        amount: new Decimal(amount).toString(),
        balanceType: "wallet",
        status: "pending",
        description: method ? `Withdrawal via ${method}` : "Withdrawal request",
        walletAddress: walletAddress || null,
        method: method || null,
      });

      await storage.createNotification({
        userId: req.user.id,
        title: "Withdrawal Request",
        message: `Withdrawal of $${amount} via ${method || "crypto"} submitted for approval`,
        type: "finance",
      });

      res.status(201).json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/finance/transfer", authMiddleware, async (req: Request, res: Response) => {
    try {
      const transferSchema = z.object({
        from: z.enum(["wallet", "live", "copy", "bot"]),
        to: z.enum(["wallet", "live", "copy", "bot"]),
        amount: z.number().positive(),
      });
      const parsed = transferSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input" });
      }
      const { from, to, amount } = parsed.data;

      if (from === to) {
        return res.status(400).json({ message: "Cannot transfer to the same account" });
      }

      const sourceBalance = await storage.getBalance(req.user.id, from);
      if (!sourceBalance || new Decimal(sourceBalance.amount).lt(new Decimal(amount))) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const destBalance = await storage.getBalance(req.user.id, to);

      const newSource = new Decimal(sourceBalance.amount).minus(amount).toString();
      await storage.updateBalance(req.user.id, from, newSource);

      const newDest = new Decimal(destBalance?.amount || "0").plus(amount).toString();
      await storage.updateBalance(req.user.id, to, newDest);

      await storage.createTransaction({
        userId: req.user.id,
        type: "transfer_out",
        amount: new Decimal(amount).toString(),
        balanceType: from,
        status: "completed",
        description: `Transfer from ${from} to ${to}`,
      });

      await storage.createTransaction({
        userId: req.user.id,
        type: "transfer_in",
        amount: new Decimal(amount).toString(),
        balanceType: to,
        status: "completed",
        description: `Transfer from ${from} to ${to}`,
      });

      await storage.createNotification({
        userId: req.user.id,
        title: "Transfer Complete",
        message: `Transferred $${amount} from ${from} to ${to}`,
        type: "finance",
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/finance/transactions", authMiddleware, async (req: Request, res: Response) => {
    try {
      const list = await storage.getTransactions(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── COPY TRADING ROUTES ───────────────────────────────────────

  app.get("/api/copy-trading/traders", async (_req: Request, res: Response) => {
    try {
      const traders = await storage.getCopyTraders();
      res.json(traders);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/copy-trading/traders/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const trader = await storage.getCopyTrader(parseInt(req.params.id));
      if (!trader) {
        return res.status(404).json({ message: "Trader not found" });
      }
      res.json(trader);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/copy-trading/subscribe", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { traderId, amount } = req.body;
      if (!traderId || !amount || new Decimal(amount).lte(0)) {
        return res.status(400).json({ message: "Invalid input" });
      }

      const balance = await storage.getBalance(req.user.id, "copy");
      if (!balance || new Decimal(balance.amount).lt(new Decimal(amount))) {
        return res.status(400).json({ message: "Insufficient copy balance" });
      }

      // Deduct from balance
      const newBalance = new Decimal(balance.amount).minus(amount).toString();
      await storage.updateBalance(req.user.id, "copy", newBalance);

      // Check for existing active subscription — if found, top up instead of creating new
      const existing = await storage.getActiveCopySubscriptionForUser(req.user.id, traderId);
      let subscription;
      if (existing) {
        const newAllocation = new Decimal(existing.allocatedAmount).plus(amount).toString();
        subscription = await storage.updateCopySubscription(existing.id, { allocatedAmount: newAllocation });
        await storage.createNotification({
          userId: req.user.id,
          title: "Copy Trading",
          message: `Added $${amount} to your copy subscription. New total: $${newAllocation}`,
          type: "info",
        });
      } else {
        subscription = await storage.createCopySubscription({
          userId: req.user.id,
          traderId,
          allocatedAmount: new Decimal(amount).toString(),
        });
        const trader = await storage.getCopyTrader(traderId);
        if (trader) {
          await storage.updateCopyTrader(traderId, { totalCopiers: (trader.totalCopiers || 0) + 1 });
        }
        await storage.createNotification({
          userId: req.user.id,
          title: "Copy Trading",
          message: `Subscribed to copy trader with $${amount}`,
          type: "info",
        });
      }

      res.status(201).json(subscription);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/copy-trading/unsubscribe/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const sub = await storage.getCopySubscription(parseInt(req.params.id));
      if (!sub) {
        return res.status(404).json({ message: "Subscription not found" });
      }
      if (sub.userId !== req.user.id) {
        return res.status(403).json({ message: "Not your subscription" });
      }

      await storage.updateCopySubscription(sub.id, { isActive: false });

      const returnAmount = new Decimal(sub.allocatedAmount).plus(new Decimal(sub.currentPnl)).toString();
      const balance = await storage.getBalance(req.user.id, "copy");
      if (balance) {
        const newBalance = new Decimal(balance.amount).plus(returnAmount).toString();
        await storage.updateBalance(req.user.id, "copy", newBalance);
      }

      const trader = await storage.getCopyTrader(sub.traderId);
      if (trader) {
        await storage.updateCopyTrader(sub.traderId, {
          totalCopiers: Math.max((trader.totalCopiers || 0) - 1, 0),
        });
      }

      await storage.createNotification({
        userId: req.user.id,
        title: "Copy Trading",
        message: "Unsubscribed from copy trader",
        type: "info",
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/copy-trading/subscriptions", authMiddleware, async (req: Request, res: Response) => {
    try {
      const subs = await storage.getCopySubscriptions(req.user.id);
      res.json(subs);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── AI BOT ROUTES ─────────────────────────────────────────────

  app.get("/api/ai-bots", async (_req: Request, res: Response) => {
    try {
      const bots = await storage.getAiBots();
      res.json(bots);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/ai-bots/subscriptions", authMiddleware, async (req: Request, res: Response) => {
    try {
      const subs = await storage.getBotSubscriptions(req.user.id);
      res.json(subs);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/ai-bots/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid bot id" });
      }
      const bot = await storage.getAiBot(id);
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }
      res.json(bot);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/ai-bots/subscribe", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { botId, amount } = req.body;
      if (!botId || !amount || new Decimal(amount).lte(0)) {
        return res.status(400).json({ message: "Invalid input" });
      }

      const balance = await storage.getBalance(req.user.id, "bot");
      if (!balance || new Decimal(balance.amount).lt(new Decimal(amount))) {
        return res.status(400).json({ message: "Insufficient bot balance" });
      }

      // Deduct from balance
      const newBalance = new Decimal(balance.amount).minus(amount).toString();
      await storage.updateBalance(req.user.id, "bot", newBalance);

      // Check for existing active subscription — if found, top up instead of creating new
      const existing = await storage.getActiveBotSubscriptionForUser(req.user.id, botId);
      let subscription;
      if (existing) {
        const newAllocation = new Decimal(existing.allocatedAmount).plus(amount).toString();
        subscription = await storage.updateBotSubscription(existing.id, { allocatedAmount: newAllocation });
        await storage.createNotification({
          userId: req.user.id,
          title: "AI Bot",
          message: `Added $${amount} to your bot allocation. New total: $${newAllocation}`,
          type: "info",
        });
      } else {
        subscription = await storage.createBotSubscription({
          userId: req.user.id,
          botId,
          allocatedAmount: new Decimal(amount).toString(),
        });
        await storage.createNotification({
          userId: req.user.id,
          title: "AI Bot",
          message: `Activated AI bot with $${amount}`,
          type: "info",
        });
      }

      res.status(201).json(subscription);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/ai-bots/unsubscribe/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
      const sub = await storage.getBotSubscription(parseInt(req.params.id));
      if (!sub) {
        return res.status(404).json({ message: "Subscription not found" });
      }
      if (sub.userId !== req.user.id) {
        return res.status(403).json({ message: "Not your subscription" });
      }

      await storage.updateBotSubscription(sub.id, { isActive: false });

      const returnAmount = new Decimal(sub.allocatedAmount).plus(new Decimal(sub.currentPnl)).toString();
      const balance = await storage.getBalance(req.user.id, "bot");
      if (balance) {
        const newBalance = new Decimal(balance.amount).plus(returnAmount).toString();
        await storage.updateBalance(req.user.id, "bot", newBalance);
      }

      await storage.createNotification({
        userId: req.user.id,
        title: "AI Bot",
        message: "Unsubscribed from AI bot",
        type: "info",
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── SUPPORT ROUTES ────────────────────────────────────────────

  app.get("/api/support/tickets", authMiddleware, async (req: Request, res: Response) => {
    try {
      const tickets = await storage.getSupportTickets(req.user.id);
      res.json(tickets);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/support/tickets", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { subject } = req.body;
      if (!subject) {
        return res.status(400).json({ message: "Subject required" });
      }

      const ticket = await storage.createSupportTicket({
        userId: req.user.id,
        subject,
        status: "open",
      });

      res.status(201).json(ticket);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/support/tickets/:id/messages", authMiddleware, async (req: Request, res: Response) => {
    try {
      const ticket = await storage.getSupportTicket(parseInt(req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      if (ticket.userId !== req.user.id) {
        return res.status(403).json({ message: "Not your ticket" });
      }
      const messages = await storage.getSupportMessages(ticket.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/support/tickets/:id/messages", authMiddleware, async (req: Request, res: Response) => {
    try {
      const ticket = await storage.getSupportTicket(parseInt(req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      if (ticket.userId !== req.user.id) {
        return res.status(403).json({ message: "Not your ticket" });
      }

      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message required" });
      }

      const msg = await storage.createSupportMessage({
        ticketId: ticket.id,
        userId: req.user.id,
        message,
        isAdmin: false,
      });

      // Real-time: notify all admin connections
      sendToAdmins({ type: "support_message_to_admin", ticketId: ticket.id, message: msg });

      res.status(201).json(msg);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── ADMIN ROUTES ──────────────────────────────────────────────

  app.get("/api/admin/users", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const allUsers = await storage.getAllUsers();
      const usersWithoutPasswords = allUsers.map((u) => {
        const { password: _, ...rest } = u;
        return rest;
      });
      res.json(usersWithoutPasswords);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/users/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateUser(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = updated;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/admin/transactions", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const txns = await storage.getAllTransactions();
      res.json(txns);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/transactions/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      const txnId = parseInt(req.params.id);

      const txn = await storage.updateTransaction(txnId, { status });
      if (!txn) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      if (status === "approved") {
        if (txn.type === "deposit") {
          const balance = await storage.getBalance(txn.userId, "wallet");
          if (balance) {
            const newBalance = new Decimal(balance.amount).plus(new Decimal(txn.amount)).toString();
            await storage.updateBalance(txn.userId, "wallet", newBalance);
          }
        } else if (txn.type === "withdrawal") {
          const balance = await storage.getBalance(txn.userId, "wallet");
          if (balance) {
            const newBalance = new Decimal(balance.amount).minus(new Decimal(txn.amount)).toString();
            await storage.updateBalance(txn.userId, "wallet", newBalance);
          }
        }
      }

      await storage.createNotification({
        userId: txn.userId,
        title: "Transaction Update",
        message: `Your ${txn.type} of $${txn.amount} has been ${status}`,
        type: "finance",
      });

      res.json(txn);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/admin/positions", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const openPositions = await storage.getAllOpenPositions();
      res.json(openPositions);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/copy-trading/trade", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const { traderId, symbol, side, pnlType, pnlAmount } = req.body;
      if (!traderId || !symbol || !side || !pnlType || !pnlAmount || new Decimal(pnlAmount).lte(0)) {
        return res.status(400).json({ message: "traderId, symbol, side, pnlType and pnlAmount are required" });
      }
      if (!["profit", "loss"].includes(pnlType)) {
        return res.status(400).json({ message: "pnlType must be 'profit' or 'loss'" });
      }

      const instrument = await storage.getInstrumentBySymbol(symbol);
      if (!instrument) {
        return res.status(404).json({ message: `Instrument '${symbol}' not found. Add it in the Instruments tab first.` });
      }

      const subs = await storage.getActiveSubscriptionsForTrader(traderId);
      if (subs.length === 0) {
        return res.json({ message: "No active subscribers for this trader", count: 0 });
      }

      const totalAllocated = subs.reduce((sum, s) => sum.plus(new Decimal(s.allocatedAmount)), new Decimal(0));
      const totalPnl = new Decimal(pnlAmount);
      const now = new Date();
      let count = 0;

      for (const sub of subs) {
        // Proportional PnL based on user's allocation share
        const proportion = new Decimal(sub.allocatedAmount).div(totalAllocated);
        const userPnl = totalPnl.mul(proportion).toDecimalPlaces(8);
        const signedPnl = pnlType === "profit" ? userPnl : userPnl.neg();

        // Create a closed position record
        const position = await storage.createPosition({
          userId: sub.userId,
          instrumentId: instrument.id,
          symbol,
          side,
          lotSize: "1",
          entryPrice: "1.00000",
          currentPrice: "1.00000",
          pnl: signedPnl.toString(),
          status: "closed",
          accountType: "copy",
          closedAt: now,
        });

        // Create the trade record referencing that position
        await storage.createTrade({
          userId: sub.userId,
          positionId: position.id,
          symbol,
          side,
          lotSize: "1",
          entryPrice: "1.00000",
          exitPrice: "1.00000",
          pnl: signedPnl.toString(),
          accountType: "copy",
          openedAt: now,
          closedAt: now,
        });

        // Update subscription PnL
        const newSubPnl = new Decimal(sub.currentPnl || "0").plus(signedPnl).toString();
        await storage.updateCopySubscription(sub.id, { currentPnl: newSubPnl });

        // Update user's copy balance — add PnL (positive = profit credited, negative = loss debited)
        const copyBalance = await storage.getBalance(sub.userId, "copy");
        if (copyBalance) {
          const newBal = new Decimal(copyBalance.amount).plus(signedPnl).toDecimalPlaces(8).toString();
          await storage.updateBalance(sub.userId, "copy", newBal);
        }

        // Notify the user
        await storage.createNotification({
          userId: sub.userId,
          title: "Copy Trading",
          message: `${side.toUpperCase()} ${symbol} — ${pnlType === "profit" ? "Profit" : "Loss"}: ${pnlType === "profit" ? "+" : "-"}$${userPnl.toFixed(2)} applied to your copy account`,
          type: pnlType === "profit" ? "success" : "warning",
        });

        count++;
      }

      res.json({ message: `PnL applied to ${count} subscriber(s)`, count });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/ai-bots/trade", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const { botId, symbol, side, pnlType, pnlAmount } = req.body;
      if (!botId || !symbol || !side || !pnlType || !pnlAmount || new Decimal(pnlAmount).lte(0)) {
        return res.status(400).json({ message: "botId, symbol, side, pnlType and pnlAmount are required" });
      }
      if (!["profit", "loss"].includes(pnlType)) {
        return res.status(400).json({ message: "pnlType must be 'profit' or 'loss'" });
      }

      const instrument = await storage.getInstrumentBySymbol(symbol);
      if (!instrument) {
        return res.status(404).json({ message: `Instrument '${symbol}' not found. Add it in the Instruments tab first.` });
      }

      const subs = await storage.getActiveSubscriptionsForBot(botId);
      if (subs.length === 0) {
        return res.json({ message: "No active subscribers for this bot", count: 0 });
      }

      const totalAllocated = subs.reduce((sum, s) => sum.plus(new Decimal(s.allocatedAmount)), new Decimal(0));
      const totalPnl = new Decimal(pnlAmount);
      const now = new Date();
      let count = 0;

      for (const sub of subs) {
        // Proportional PnL based on user's allocation share
        const proportion = new Decimal(sub.allocatedAmount).div(totalAllocated);
        const userPnl = totalPnl.mul(proportion).toDecimalPlaces(8);
        const signedPnl = pnlType === "profit" ? userPnl : userPnl.neg();

        // Create a closed position record
        const position = await storage.createPosition({
          userId: sub.userId,
          instrumentId: instrument.id,
          symbol,
          side,
          lotSize: "1",
          entryPrice: "1.00000",
          currentPrice: "1.00000",
          pnl: signedPnl.toString(),
          status: "closed",
          accountType: "bot",
          closedAt: now,
        });

        // Create the trade record referencing that position
        await storage.createTrade({
          userId: sub.userId,
          positionId: position.id,
          symbol,
          side,
          lotSize: "1",
          entryPrice: "1.00000",
          exitPrice: "1.00000",
          pnl: signedPnl.toString(),
          accountType: "bot",
          openedAt: now,
          closedAt: now,
        });

        // Update subscription PnL
        const newSubPnl = new Decimal(sub.currentPnl || "0").plus(signedPnl).toString();
        await storage.updateBotSubscription(sub.id, { currentPnl: newSubPnl });

        // Update user's bot balance — add PnL
        const botBalance = await storage.getBalance(sub.userId, "bot");
        if (botBalance) {
          const newBal = new Decimal(botBalance.amount).plus(signedPnl).toDecimalPlaces(8).toString();
          await storage.updateBalance(sub.userId, "bot", newBal);
        }

        // Notify the user
        await storage.createNotification({
          userId: sub.userId,
          title: "AI Bot",
          message: `${side.toUpperCase()} ${symbol} — ${pnlType === "profit" ? "Profit" : "Loss"}: ${pnlType === "profit" ? "+" : "-"}$${userPnl.toFixed(2)} applied to your bot account`,
          type: pnlType === "profit" ? "success" : "warning",
        });

        count++;
      }

      res.json({ message: `PnL applied to ${count} subscriber(s)`, count });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/copy-traders", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const trader = await storage.createCopyTrader(req.body);
      res.status(201).json(trader);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/copy-traders/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateCopyTrader(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Trader not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/ai-bots", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const bot = await storage.createAiBot(req.body);
      res.status(201).json(bot);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/ai-bots/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateAiBot(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Bot not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/admin/support/tickets", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const tickets = await storage.getAllSupportTickets();
      res.json(tickets);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/support/tickets/:id/messages", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message required" });
      }

      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });

      const msg = await storage.createSupportMessage({
        ticketId,
        userId: req.user.id,
        message,
        isAdmin: true,
      });

      await storage.updateSupportTicket(ticketId, { status: "in_progress" });

      // Real-time: push to the user who opened this ticket
      sendToUserId(ticket.userId, { type: "support_message_to_user", ticketId, message: msg });

      res.status(201).json(msg);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/support/tickets/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateSupportTicket(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/instruments", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const instrument = await storage.createInstrument(req.body);
      res.status(201).json(instrument);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── DEPOSIT WALLETS ───────────────────────────────────────────

  app.get("/api/deposit-wallets", authMiddleware, async (_req: Request, res: Response) => {
    try {
      const wallets = await storage.getDepositWallets(true);
      res.json(wallets);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.get("/api/admin/deposit-wallets", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const wallets = await storage.getDepositWallets(false);
      res.json(wallets);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/deposit-wallets", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const wallet = await storage.createDepositWallet(req.body);
      res.status(201).json(wallet);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/deposit-wallets/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateDepositWallet(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Wallet not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.delete("/api/admin/deposit-wallets/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      await storage.deleteDepositWallet(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.patch("/api/admin/instruments/:id", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const updated = await storage.updateInstrument(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Instrument not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // ─── ADMIN NOTIFICATIONS ROUTES ────────────────────────────────

  app.get("/api/admin/notifications", authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
    try {
      const notifs = await storage.getAllNotifications();
      res.json(notifs);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/admin/notifications", authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        userId: z.string().min(1),
        title: z.string().min(1),
        message: z.string().min(1),
        type: z.enum(["info", "success", "warning", "trade", "bot", "billing"]).default("info"),
      });
      const body = schema.parse(req.body);
      const user = await storage.getUser(body.userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      const notif = await pushNotifToUser(body.userId, {
        userId: body.userId,
        title: body.title,
        message: body.message,
        type: body.type,
      });
      res.status(201).json(notif);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid request" });
    }
  });

  // ─── WEBSOCKET SETUP ───────────────────────────────────────────

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  _wss = wss;

  wss.on("connection", (ws) => {
    ws.on("message", async (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === "subscribe") {
          (ws as any).subscriptions = msg.symbols || [];
        } else if (msg.type === "auth") {
          try {
            const payload = verifyAccessToken(msg.token);
            (ws as any).userId = payload.userId;
            (ws as any).isAdmin = payload.isAdmin ?? false;
            // Send current unread count on auth
            const notifs = await storage.getNotifications(payload.userId);
            const unread = notifs.filter((n) => !n.isRead).length;
            if (ws.readyState === 1) {
              ws.send(JSON.stringify({ type: "notification_count", unread }));
            }
          } catch {
            // Invalid token — ignore auth
          }
        }
      } catch {}
    });
  });

  let symbolIndex = 0;
  const priceInterval = setInterval(async () => { // runs every 30s
    try {
      const allSymbols = new Set<string>();
      wss.clients.forEach((client) => {
        const subs = (client as any).subscriptions as string[] | undefined;
        if (subs) {
          subs.forEach((s) => allSymbols.add(s));
        }
      });

      const symbols = Array.from(allSymbols);
      if (symbols.length === 0) return;

      const symbol = symbols[symbolIndex % symbols.length];
      symbolIndex++;

      const price = await fetchPrice(symbol);
      const timestamp = Date.now();

      wss.clients.forEach((client) => {
        const subs = (client as any).subscriptions as string[] | undefined;
        if (subs && subs.includes(symbol) && client.readyState === 1) {
          client.send(JSON.stringify({ type: "price", symbol, price, timestamp }));
        }
      });

      const openPositions = await storage.getAllOpenPositions();
      const positionsForSymbol = openPositions.filter((p) => p.symbol === symbol);

      if (positionsForSymbol.length > 0) {
        // Fetch the instrument ONCE for this symbol to get the correct contractSize
        const instrument = await storage.getInstrumentBySymbol(symbol);
        const contractSize = new Decimal(instrument?.contractSize || "100000");

        for (const pos of positionsForSymbol) {
          const lotSize = new Decimal(pos.lotSize);
          const entryPrice = new Decimal(pos.entryPrice);
          const currentPriceDecimal = new Decimal(price);

          // Use shared helper — handles JPY conversion and correct contractSize
          const pnl = calculatePnl(pos.side, entryPrice, currentPriceDecimal, lotSize, contractSize, symbol);

          await storage.updatePosition(pos.id, {
            currentPrice: price.toString(),
            pnl: pnl.toDecimalPlaces(8).toString(),
          });
        }
      }
    } catch {}
  }, 5000);

  httpServer.on("close", () => {
    clearInterval(priceInterval);
    wss.close();
  });

  return httpServer;
}
