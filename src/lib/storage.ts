import { Asset, PaymentRequest, Session, Trade, Transaction, User } from "./types";

const K = {
  users: "assetyzer:users",
  assets: "assetyzer:assets",
  transactions: "assetyzer:transactions",
  trades: "assetyzer:trades",
  paymentRequests: "assetyzer:paymentRequests",
  balances: "assetyzer:balances",
  session: "assetyzer:session",
  seeded: "assetyzer:seeded:v1",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Users
export const getUsers = (): User[] => read<User[]>(K.users, []);
export const saveUsers = (users: User[]) => write(K.users, users);
export const findUserByEmail = (email: string) =>
  getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
export const findUserByPaymail = (paymail: string) =>
  getUsers().find((u) => u.paymail.toLowerCase() === paymail.toLowerCase());
export const findUserById = (id: string) => getUsers().find((u) => u.id === id);

export const upsertUser = (user: User) => {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  saveUsers(users);
};

// Assets
export const getAssets = (): Asset[] => read<Asset[]>(K.assets, []);
export const saveAssets = (assets: Asset[]) => write(K.assets, assets);
export const addAsset = (asset: Asset) => {
  const assets = getAssets();
  assets.push(asset);
  saveAssets(assets);
};
export const findAssetById = (id: string) => getAssets().find((a) => a.id === id);

// Balances: { [userId]: { [assetId]: amount } }
export type BalanceMap = Record<string, Record<string, number>>;
export const getBalances = (): BalanceMap => read<BalanceMap>(K.balances, {});
export const saveBalances = (b: BalanceMap) => write(K.balances, b);

export const getUserBalance = (userId: string, assetId: string): number => {
  const b = getBalances();
  return b[userId]?.[assetId] ?? 0;
};

export const setUserBalance = (userId: string, assetId: string, amount: number) => {
  const b = getBalances();
  if (!b[userId]) b[userId] = {};
  b[userId][assetId] = amount;
  saveBalances(b);
};

export const adjustBalance = (userId: string, assetId: string, delta: number) => {
  const current = getUserBalance(userId, assetId);
  setUserBalance(userId, assetId, current + delta);
};

export const getUserHoldings = (userId: string): { asset: Asset; amount: number }[] => {
  const b = getBalances()[userId] ?? {};
  const out: { asset: Asset; amount: number }[] = [];
  for (const [assetId, amount] of Object.entries(b)) {
    const asset = findAssetById(assetId);
    if (asset && amount > 0) out.push({ asset, amount });
  }
  return out;
};

// Transactions
export const getTransactions = (): Transaction[] =>
  read<Transaction[]>(K.transactions, []);
export const saveTransactions = (txs: Transaction[]) => write(K.transactions, txs);
export const addTransaction = (tx: Transaction) => {
  const txs = getTransactions();
  txs.unshift(tx);
  saveTransactions(txs);
};
export const getUserTransactions = (userId: string): Transaction[] =>
  getTransactions().filter((t) => t.senderId === userId || t.receiverId === userId);

// Trades
export const getTrades = (): Trade[] => read<Trade[]>(K.trades, []);
export const saveTrades = (t: Trade[]) => write(K.trades, t);
export const addTrade = (trade: Trade) => {
  const t = getTrades();
  t.unshift(trade);
  saveTrades(t);
};
export const updateTrade = (id: string, patch: Partial<Trade>) => {
  const t = getTrades();
  const idx = t.findIndex((tr) => tr.id === id);
  if (idx >= 0) {
    t[idx] = { ...t[idx], ...patch };
    saveTrades(t);
  }
};

// Payment requests
export const getPaymentRequests = (): PaymentRequest[] =>
  read<PaymentRequest[]>(K.paymentRequests, []);
export const savePaymentRequests = (p: PaymentRequest[]) => write(K.paymentRequests, p);
export const addPaymentRequest = (p: PaymentRequest) => {
  const all = getPaymentRequests();
  all.unshift(p);
  savePaymentRequests(all);
};
export const updatePaymentRequest = (id: string, patch: Partial<PaymentRequest>) => {
  const all = getPaymentRequests();
  const idx = all.findIndex((p) => p.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...patch };
    savePaymentRequests(all);
  }
};

// Session
export const getSession = (): Session | null => read<Session | null>(K.session, null);
export const setSession = (s: Session | null) => {
  if (s === null) {
    if (typeof window !== "undefined") localStorage.removeItem(K.session);
  } else write(K.session, s);
};

// Seed flag
export const isSeeded = () => read<boolean>(K.seeded, false);
export const markSeeded = () => write(K.seeded, true);

// Hard reset
export const resetAll = () => {
  if (typeof window === "undefined") return;
  Object.values(K).forEach((k) => localStorage.removeItem(k));
};
