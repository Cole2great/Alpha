import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, numeric, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  country: text("country"),
  address: text("address"),
  kycStatus: text("kyc_status").notNull().default("not_submitted"),
  kycDocumentUrl: text("kyc_document_url"),
  employmentStatus: text("employment_status"),
  monthlyIncome: text("monthly_income"),
  role: text("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const balances = pgTable("balances", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull().default("0"),
  currency: text("currency").notNull().default("USD"),
}, (t) => [
  unique().on(t.userId, t.type),
]);

export const insertBalanceSchema = createInsertSchema(balances).omit({
  id: true,
});
export type InsertBalance = z.infer<typeof insertBalanceSchema>;
export type Balance = typeof balances.$inferSelect;

export const instruments = pgTable("instruments", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  contractSize: numeric("contract_size", { precision: 20, scale: 8 }),
  pipSize: numeric("pip_size", { precision: 20, scale: 8 }),
  minLot: numeric("min_lot", { precision: 20, scale: 8 }).notNull().default("0.01"),
  maxLot: numeric("max_lot", { precision: 20, scale: 8 }).notNull().default("100"),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertInstrumentSchema = createInsertSchema(instruments).omit({
  id: true,
});
export type InsertInstrument = z.infer<typeof insertInstrumentSchema>;
export type Instrument = typeof instruments.$inferSelect;

export const positions = pgTable("positions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  instrumentId: integer("instrument_id").notNull().references(() => instruments.id),
  symbol: varchar("symbol").notNull(),
  side: text("side").notNull(),
  lotSize: numeric("lot_size", { precision: 20, scale: 8 }).notNull(),
  entryPrice: numeric("entry_price", { precision: 20, scale: 8 }).notNull(),
  currentPrice: numeric("current_price", { precision: 20, scale: 8 }).notNull(),
  stopLoss: numeric("stop_loss", { precision: 20, scale: 8 }),
  takeProfit: numeric("take_profit", { precision: 20, scale: 8 }),
  pnl: numeric("pnl", { precision: 20, scale: 8 }).notNull().default("0"),
  status: text("status").notNull().default("open"),
  accountType: text("account_type").notNull(),
  openedAt: timestamp("opened_at").notNull().defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const insertPositionSchema = createInsertSchema(positions).omit({
  id: true,
});
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Position = typeof positions.$inferSelect;

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  positionId: integer("position_id").notNull().references(() => positions.id),
  symbol: varchar("symbol").notNull(),
  side: text("side").notNull(),
  lotSize: numeric("lot_size", { precision: 20, scale: 8 }).notNull(),
  entryPrice: numeric("entry_price", { precision: 20, scale: 8 }).notNull(),
  exitPrice: numeric("exit_price", { precision: 20, scale: 8 }).notNull(),
  pnl: numeric("pnl", { precision: 20, scale: 8 }).notNull(),
  accountType: text("account_type").notNull(),
  openedAt: timestamp("opened_at").notNull(),
  closedAt: timestamp("closed_at").notNull(),
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
});
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof trades.$inferSelect;

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
  balanceType: text("balance_type").notNull(),
  status: text("status").notNull().default("pending"),
  description: text("description"),
  proofImageUrl: text("proof_image_url"),
  transactionHash: text("transaction_hash"),
  walletAddress: text("wallet_address"),
  method: text("method"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

export const copyTraders = pgTable("copy_traders", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  avatar: text("avatar"),
  description: text("description"),
  totalReturn: numeric("total_return", { precision: 20, scale: 8 }).notNull().default("0"),
  totalCopiers: integer("total_copiers").notNull().default(0),
  riskLevel: text("risk_level").notNull().default("medium"),
  winRate: numeric("win_rate", { precision: 20, scale: 8 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertCopyTraderSchema = createInsertSchema(copyTraders).omit({
  id: true,
});
export type InsertCopyTrader = z.infer<typeof insertCopyTraderSchema>;
export type CopyTrader = typeof copyTraders.$inferSelect;

export const copySubscriptions = pgTable("copy_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  traderId: integer("trader_id").notNull().references(() => copyTraders.id),
  allocatedAmount: numeric("allocated_amount", { precision: 20, scale: 8 }).notNull(),
  currentPnl: numeric("current_pnl", { precision: 20, scale: 8 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export const insertCopySubscriptionSchema = createInsertSchema(copySubscriptions).omit({
  id: true,
});
export type InsertCopySubscription = z.infer<typeof insertCopySubscriptionSchema>;
export type CopySubscription = typeof copySubscriptions.$inferSelect;

export const aiBots = pgTable("ai_bots", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  strategy: text("strategy"),
  totalReturn: numeric("total_return", { precision: 20, scale: 8 }).notNull().default("0"),
  accuracy: numeric("accuracy", { precision: 20, scale: 8 }).notNull().default("0"),
  riskLevel: text("risk_level").notNull().default("medium"),
  isActive: boolean("is_active").notNull().default(true),
  totalSubscribers: integer("total_subscribers").notNull().default(0),
});

export const insertAiBotSchema = createInsertSchema(aiBots).omit({
  id: true,
});
export type InsertAiBot = z.infer<typeof insertAiBotSchema>;
export type AiBot = typeof aiBots.$inferSelect;

export const botSubscriptions = pgTable("bot_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  botId: integer("bot_id").notNull().references(() => aiBots.id),
  allocatedAmount: numeric("allocated_amount", { precision: 20, scale: 8 }).notNull(),
  currentPnl: numeric("current_pnl", { precision: 20, scale: 8 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export const insertBotSubscriptionSchema = createInsertSchema(botSubscriptions).omit({
  id: true,
});
export type InsertBotSubscription = z.infer<typeof insertBotSubscriptionSchema>;
export type BotSubscription = typeof botSubscriptions.$inferSelect;

export const billings = pgTable("billings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  amount: numeric("amount", { precision: 20, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  paidAt: timestamp("paid_at"),
});

export const insertBillingSchema = createInsertSchema(billings).omit({
  id: true,
  createdAt: true,
  paidAt: true,
});
export type InsertBilling = z.infer<typeof insertBillingSchema>;
export type Billing = typeof billings.$inferSelect;

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"),
  isRead: boolean("is_read").notNull().default(false),
  relatedId: integer("related_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subject: varchar("subject").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  createdAt: true,
});
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

export const supportMessages = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => supportTickets.id),
  userId: varchar("user_id"),
  message: text("message").notNull(),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSupportMessageSchema = createInsertSchema(supportMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertSupportMessage = z.infer<typeof insertSupportMessageSchema>;
export type SupportMessage = typeof supportMessages.$inferSelect;

export const depositWallets = pgTable("deposit_wallets", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol").notNull(),
  name: text("name").notNull(),
  network: text("network"),
  address: text("address").notNull(),
  iconUrl: text("icon_url"),
  qrCodeImageUrl: text("qr_code_image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDepositWalletSchema = createInsertSchema(depositWallets).omit({
  id: true,
  createdAt: true,
});
export type InsertDepositWallet = z.infer<typeof insertDepositWalletSchema>;
export type DepositWallet = typeof depositWallets.$inferSelect;

export const refreshTokens = pgTable("refresh_tokens", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRefreshTokenSchema = createInsertSchema(refreshTokens).omit({
  id: true,
  createdAt: true,
});
export type InsertRefreshToken = z.infer<typeof insertRefreshTokenSchema>;
export type RefreshToken = typeof refreshTokens.$inferSelect;
