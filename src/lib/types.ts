export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  paymail: string;
  emailVerified: boolean;
  kybStatus: boolean;
  kybDetails?: KYBDetails;
  createdAt: number;
};

export type KYBDetails = {
  businessName: string;
  businessType: string;
  registrationNumber: string;
  country: string;
  address: string;
};

export type Asset = {
  id: string;
  contractTitle: string;
  assetType: string;
  symbol: string;
  totalTokens: number;
  description?: string;
  creatorId: string;
  contractAddress: string;
  createdAt: number;
};

export type Transaction = {
  id: string;
  senderId: string;
  receiverId: string;
  assetId: string;
  amount: number;
  memo: string;
  nodeHash: string;
  blockHeight: number;
  timestamp: number;
  type: "transfer" | "mint" | "trade";
};

export type Trade = {
  id: string;
  offerUserId: string;
  counterpartyPaymail: string;
  offerAssetId: string;
  offerAmount: number;
  requestAssetId: string;
  requestAmount: number;
  expiry: number;
  status: "pending" | "accepted" | "rejected" | "expired" | "cancelled";
  createdAt: number;
};

export type PaymentRequest = {
  id: string;
  fromUserId: string;
  toPaymail: string;
  assetId: string;
  amount: number;
  memo: string;
  status: "pending" | "paid" | "declined";
  createdAt: number;
};

export type Session = {
  userId: string;
};
