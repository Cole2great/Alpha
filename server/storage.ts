import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import {
  users, type User, type InsertUser,
  balances, type Balance, type InsertBalance,
  instruments, type Instrument, type InsertInstrument,
  positions, type Position, type InsertPosition,
  trades, type Trade, type InsertTrade,
  transactions, type Transaction, type InsertTransaction,
  copyTraders, type CopyTrader, type InsertCopyTrader,
  copySubscriptions, type CopySubscription, type InsertCopySubscription,
  aiBots, type AiBot, type InsertAiBot,
  botSubscriptions, type BotSubscription, type InsertBotSubscription,
  billings, type Billing, type InsertBilling,
  notifications, type Notification, type InsertNotification,
  supportTickets, type SupportTicket, type InsertSupportTicket,
  supportMessages, type SupportMessage, type InsertSupportMessage,
  depositWallets, type DepositWallet, type InsertDepositWallet,
  refreshTokens, type RefreshToken, type InsertRefreshToken,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  getBalances(userId: string): Promise<Balance[]>;
  getBalance(userId: string, type: string): Promise<Balance | undefined>;
  createBalance(data: InsertBalance): Promise<Balance>;
  updateBalance(userId: string, type: string, amount: string): Promise<Balance | undefined>;
  initializeBalances(userId: string): Promise<void>;

  getInstruments(): Promise<Instrument[]>;
  getInstrument(id: number): Promise<Instrument | undefined>;
  getInstrumentBySymbol(symbol: string): Promise<Instrument | undefined>;
  createInstrument(data: InsertInstrument): Promise<Instrument>;
  updateInstrument(id: number, data: Partial<Instrument>): Promise<Instrument | undefined>;

  getPositions(userId: string, status?: string): Promise<Position[]>;
  getPositionsByAccount(userId: string, accountType: string, status?: string): Promise<Position[]>;
  getPosition(id: number): Promise<Position | undefined>;
  getAllOpenPositions(): Promise<Position[]>;
  createPosition(data: InsertPosition): Promise<Position>;
  updatePosition(id: number, data: Partial<Position>): Promise<Position | undefined>;

  getTrades(userId: string): Promise<Trade[]>;
  createTrade(data: InsertTrade): Promise<Trade>;

  getTransactions(userId: string): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  createTransaction(data: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction | undefined>;

  getCopyTraders(): Promise<CopyTrader[]>;
  getCopyTrader(id: number): Promise<CopyTrader | undefined>;
  createCopyTrader(data: InsertCopyTrader): Promise<CopyTrader>;
  updateCopyTrader(id: number, data: Partial<CopyTrader>): Promise<CopyTrader | undefined>;

  getCopySubscriptions(userId: string): Promise<CopySubscription[]>;
  getCopySubscription(id: number): Promise<CopySubscription | undefined>;
  getActiveCopySubscriptionForUser(userId: string, traderId: number): Promise<CopySubscription | undefined>;
  getActiveSubscriptionsForTrader(traderId: number): Promise<CopySubscription[]>;
  createCopySubscription(data: InsertCopySubscription): Promise<CopySubscription>;
  updateCopySubscription(id: number, data: Partial<CopySubscription>): Promise<CopySubscription | undefined>;

  getAiBots(): Promise<AiBot[]>;
  getAiBot(id: number): Promise<AiBot | undefined>;
  createAiBot(data: InsertAiBot): Promise<AiBot>;
  updateAiBot(id: number, data: Partial<AiBot>): Promise<AiBot | undefined>;

  getBotSubscriptions(userId: string): Promise<BotSubscription[]>;
  getBotSubscription(id: number): Promise<BotSubscription | undefined>;
  getActiveBotSubscriptionForUser(userId: string, botId: number): Promise<BotSubscription | undefined>;
  getActiveSubscriptionsForBot(botId: number): Promise<BotSubscription[]>;
  createBotSubscription(data: InsertBotSubscription): Promise<BotSubscription>;
  updateBotSubscription(id: number, data: Partial<BotSubscription>): Promise<BotSubscription | undefined>;

  getBilling(id: number): Promise<Billing | undefined>;
  getUserBillings(userId: string): Promise<Billing[]>;
  getAllBillings(): Promise<Billing[]>;
  createBilling(data: InsertBilling): Promise<Billing>;
  updateBilling(id: number, data: Partial<Billing>): Promise<Billing | undefined>;

  getNotifications(userId: string): Promise<Notification[]>;
  getAllNotifications(): Promise<Notification[]>;
  createNotification(data: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;

  getSupportTickets(userId: string): Promise<SupportTicket[]>;
  getAllSupportTickets(): Promise<SupportTicket[]>;
  getSupportTicket(id: number): Promise<SupportTicket | undefined>;
  createSupportTicket(data: InsertSupportTicket): Promise<SupportTicket>;
  updateSupportTicket(id: number, data: Partial<SupportTicket>): Promise<SupportTicket | undefined>;
  getSupportMessages(ticketId: number): Promise<SupportMessage[]>;
  createSupportMessage(data: InsertSupportMessage): Promise<SupportMessage>;

  getDepositWallets(activeOnly?: boolean): Promise<DepositWallet[]>;
  getDepositWallet(id: number): Promise<DepositWallet | undefined>;
  createDepositWallet(data: InsertDepositWallet): Promise<DepositWallet>;
  updateDepositWallet(id: number, data: Partial<DepositWallet>): Promise<DepositWallet | undefined>;
  deleteDepositWallet(id: number): Promise<void>;

  createRefreshToken(data: InsertRefreshToken): Promise<RefreshToken>;
  getRefreshToken(token: string): Promise<RefreshToken | undefined>;
  deleteRefreshToken(token: string): Promise<void>;
  deleteUserRefreshTokens(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getBalances(userId: string): Promise<Balance[]> {
    return await db.select().from(balances).where(eq(balances.userId, userId));
  }

  async getBalance(userId: string, type: string): Promise<Balance | undefined> {
    const [balance] = await db.select().from(balances).where(and(eq(balances.userId, userId), eq(balances.type, type)));
    return balance;
  }

  async createBalance(data: InsertBalance): Promise<Balance> {
    const [balance] = await db.insert(balances).values(data).returning();
    return balance;
  }

  async updateBalance(userId: string, type: string, amount: string): Promise<Balance | undefined> {
    const [balance] = await db.update(balances).set({ amount }).where(and(eq(balances.userId, userId), eq(balances.type, type))).returning();
    return balance;
  }

  async initializeBalances(userId: string): Promise<void> {
    const types = ["wallet", "live", "copy", "bot"];
    for (const type of types) {
      await db.insert(balances).values({ userId, type, amount: "0" });
    }
  }

  async getInstruments(): Promise<Instrument[]> {
    return await db.select().from(instruments).where(eq(instruments.isActive, true));
  }

  async getInstrument(id: number): Promise<Instrument | undefined> {
    const [instrument] = await db.select().from(instruments).where(eq(instruments.id, id));
    return instrument;
  }

  async getInstrumentBySymbol(symbol: string): Promise<Instrument | undefined> {
    const [instrument] = await db.select().from(instruments).where(eq(instruments.symbol, symbol));
    return instrument;
  }

  async createInstrument(data: InsertInstrument): Promise<Instrument> {
    const [instrument] = await db.insert(instruments).values(data).returning();
    return instrument;
  }

  async updateInstrument(id: number, data: Partial<Instrument>): Promise<Instrument | undefined> {
    const [instrument] = await db.update(instruments).set(data).where(eq(instruments.id, id)).returning();
    return instrument;
  }

  async getPositions(userId: string, status?: string): Promise<Position[]> {
    if (status) {
      return await db.select().from(positions).where(and(eq(positions.userId, userId), eq(positions.status, status))).orderBy(desc(positions.openedAt));
    }
    return await db.select().from(positions).where(eq(positions.userId, userId)).orderBy(desc(positions.openedAt));
  }

  async getPositionsByAccount(userId: string, accountType: string, status?: string): Promise<Position[]> {
    if (status) {
      return await db.select().from(positions).where(and(eq(positions.userId, userId), eq(positions.accountType, accountType), eq(positions.status, status))).orderBy(desc(positions.openedAt));
    }
    return await db.select().from(positions).where(and(eq(positions.userId, userId), eq(positions.accountType, accountType))).orderBy(desc(positions.openedAt));
  }

  async getPosition(id: number): Promise<Position | undefined> {
    const [position] = await db.select().from(positions).where(eq(positions.id, id));
    return position;
  }

  async getAllOpenPositions(): Promise<Position[]> {
    return await db.select().from(positions).where(eq(positions.status, "open"));
  }

  async createPosition(data: InsertPosition): Promise<Position> {
    const [position] = await db.insert(positions).values(data).returning();
    return position;
  }

  async updatePosition(id: number, data: Partial<Position>): Promise<Position | undefined> {
    const [position] = await db.update(positions).set(data).where(eq(positions.id, id)).returning();
    return position;
  }

  async getTrades(userId: string): Promise<Trade[]> {
    return await db.select().from(trades).where(eq(trades.userId, userId)).orderBy(desc(trades.closedAt));
  }

  async createTrade(data: InsertTrade): Promise<Trade> {
    const [trade] = await db.insert(trades).values(data).returning();
    return trade;
  }

  async getTransactions(userId: string): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.createdAt));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions);
  }

  async createTransaction(data: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(data).returning();
    return transaction;
  }

  async updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction | undefined> {
    const [transaction] = await db.update(transactions).set(data).where(eq(transactions.id, id)).returning();
    return transaction;
  }

  async getCopyTraders(): Promise<CopyTrader[]> {
    return await db.select().from(copyTraders).where(eq(copyTraders.isActive, true));
  }

  async getCopyTrader(id: number): Promise<CopyTrader | undefined> {
    const [trader] = await db.select().from(copyTraders).where(eq(copyTraders.id, id));
    return trader;
  }

  async createCopyTrader(data: InsertCopyTrader): Promise<CopyTrader> {
    const [trader] = await db.insert(copyTraders).values(data).returning();
    return trader;
  }

  async updateCopyTrader(id: number, data: Partial<CopyTrader>): Promise<CopyTrader | undefined> {
    const [trader] = await db.update(copyTraders).set(data).where(eq(copyTraders.id, id)).returning();
    return trader;
  }

  async getCopySubscriptions(userId: string): Promise<CopySubscription[]> {
    return await db.select().from(copySubscriptions).where(and(eq(copySubscriptions.userId, userId), eq(copySubscriptions.isActive, true)));
  }

  async getCopySubscription(id: number): Promise<CopySubscription | undefined> {
    const [sub] = await db.select().from(copySubscriptions).where(eq(copySubscriptions.id, id));
    return sub;
  }

  async getActiveCopySubscriptionForUser(userId: string, traderId: number): Promise<CopySubscription | undefined> {
    const [sub] = await db.select().from(copySubscriptions).where(
      and(eq(copySubscriptions.userId, userId), eq(copySubscriptions.traderId, traderId), eq(copySubscriptions.isActive, true))
    );
    return sub;
  }

  async getActiveSubscriptionsForTrader(traderId: number): Promise<CopySubscription[]> {
    return await db.select().from(copySubscriptions).where(and(eq(copySubscriptions.traderId, traderId), eq(copySubscriptions.isActive, true)));
  }

  async createCopySubscription(data: InsertCopySubscription): Promise<CopySubscription> {
    const [sub] = await db.insert(copySubscriptions).values(data).returning();
    return sub;
  }

  async updateCopySubscription(id: number, data: Partial<CopySubscription>): Promise<CopySubscription | undefined> {
    const [sub] = await db.update(copySubscriptions).set(data).where(eq(copySubscriptions.id, id)).returning();
    return sub;
  }

  async getAiBots(): Promise<AiBot[]> {
    return await db.select().from(aiBots).where(eq(aiBots.isActive, true));
  }

  async getAiBot(id: number): Promise<AiBot | undefined> {
    const [bot] = await db.select().from(aiBots).where(eq(aiBots.id, id));
    return bot;
  }

  async createAiBot(data: InsertAiBot): Promise<AiBot> {
    const [bot] = await db.insert(aiBots).values(data).returning();
    return bot;
  }

  async updateAiBot(id: number, data: Partial<AiBot>): Promise<AiBot | undefined> {
    const [bot] = await db.update(aiBots).set(data).where(eq(aiBots.id, id)).returning();
    return bot;
  }

  async getBotSubscriptions(userId: string): Promise<BotSubscription[]> {
    return await db.select().from(botSubscriptions).where(and(eq(botSubscriptions.userId, userId), eq(botSubscriptions.isActive, true)));
  }

  async getBotSubscription(id: number): Promise<BotSubscription | undefined> {
    const [sub] = await db.select().from(botSubscriptions).where(eq(botSubscriptions.id, id));
    return sub;
  }

  async getActiveBotSubscriptionForUser(userId: string, botId: number): Promise<BotSubscription | undefined> {
    const [sub] = await db.select().from(botSubscriptions).where(
      and(eq(botSubscriptions.userId, userId), eq(botSubscriptions.botId, botId), eq(botSubscriptions.isActive, true))
    );
    return sub;
  }

  async getActiveSubscriptionsForBot(botId: number): Promise<BotSubscription[]> {
    return await db.select().from(botSubscriptions).where(and(eq(botSubscriptions.botId, botId), eq(botSubscriptions.isActive, true)));
  }

  async createBotSubscription(data: InsertBotSubscription): Promise<BotSubscription> {
    const [sub] = await db.insert(botSubscriptions).values(data).returning();
    return sub;
  }

  async updateBotSubscription(id: number, data: Partial<BotSubscription>): Promise<BotSubscription | undefined> {
    const [sub] = await db.update(botSubscriptions).set(data).where(eq(botSubscriptions.id, id)).returning();
    return sub;
  }

  async getBilling(id: number): Promise<Billing | undefined> {
    const [billing] = await db.select().from(billings).where(eq(billings.id, id));
    return billing;
  }

  async getUserBillings(userId: string): Promise<Billing[]> {
    return await db.select().from(billings).where(eq(billings.userId, userId)).orderBy(desc(billings.createdAt));
  }

  async getAllBillings(): Promise<Billing[]> {
    return await db.select().from(billings).orderBy(desc(billings.createdAt));
  }

  async createBilling(data: InsertBilling): Promise<Billing> {
    const [billing] = await db.insert(billings).values(data).returning();
    return billing;
  }

  async updateBilling(id: number, data: Partial<Billing>): Promise<Billing | undefined> {
    const [billing] = await db.update(billings).set(data).where(eq(billings.id, id)).returning();
    return billing;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async getAllNotifications(): Promise<Notification[]> {
    return await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(300);
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(data).returning();
    return notification;
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
  }

  async getSupportTickets(userId: string): Promise<SupportTicket[]> {
    return await db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(desc(supportTickets.createdAt));
  }

  async getAllSupportTickets(): Promise<SupportTicket[]> {
    return await db.select().from(supportTickets);
  }

  async getSupportTicket(id: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket;
  }

  async createSupportTicket(data: InsertSupportTicket): Promise<SupportTicket> {
    const [ticket] = await db.insert(supportTickets).values(data).returning();
    return ticket;
  }

  async updateSupportTicket(id: number, data: Partial<SupportTicket>): Promise<SupportTicket | undefined> {
    const [ticket] = await db.update(supportTickets).set(data).where(eq(supportTickets.id, id)).returning();
    return ticket;
  }

  async getSupportMessages(ticketId: number): Promise<SupportMessage[]> {
    return await db.select().from(supportMessages).where(eq(supportMessages.ticketId, ticketId)).orderBy(supportMessages.createdAt);
  }

  async createSupportMessage(data: InsertSupportMessage): Promise<SupportMessage> {
    const [message] = await db.insert(supportMessages).values(data).returning();
    return message;
  }

  async getDepositWallets(activeOnly?: boolean): Promise<DepositWallet[]> {
    if (activeOnly) {
      return await db.select().from(depositWallets).where(eq(depositWallets.isActive, true)).orderBy(depositWallets.sortOrder, depositWallets.id);
    }
    return await db.select().from(depositWallets).orderBy(depositWallets.sortOrder, depositWallets.id);
  }

  async getDepositWallet(id: number): Promise<DepositWallet | undefined> {
    const [wallet] = await db.select().from(depositWallets).where(eq(depositWallets.id, id));
    return wallet;
  }

  async createDepositWallet(data: InsertDepositWallet): Promise<DepositWallet> {
    const [wallet] = await db.insert(depositWallets).values(data).returning();
    return wallet;
  }

  async updateDepositWallet(id: number, data: Partial<DepositWallet>): Promise<DepositWallet | undefined> {
    const [wallet] = await db.update(depositWallets).set(data).where(eq(depositWallets.id, id)).returning();
    return wallet;
  }

  async deleteDepositWallet(id: number): Promise<void> {
    await db.delete(depositWallets).where(eq(depositWallets.id, id));
  }

  async createRefreshToken(data: InsertRefreshToken): Promise<RefreshToken> {
    const [token] = await db.insert(refreshTokens).values(data).returning();
    return token;
  }

  async getRefreshToken(token: string): Promise<RefreshToken | undefined> {
    const [result] = await db.select().from(refreshTokens).where(eq(refreshTokens.token, token));
    return result;
  }

  async deleteRefreshToken(token: string): Promise<void> {
    await db.delete(refreshTokens).where(eq(refreshTokens.token, token));
  }

  async deleteUserRefreshTokens(userId: string): Promise<void> {
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, userId));
  }
}

export const storage = new DatabaseStorage();
