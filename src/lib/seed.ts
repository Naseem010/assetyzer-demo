import { generateContractAddress, generateNodeHash, currentBlockHeight } from "./blockchain";
import {
  addAsset,
  addTransaction,
  isSeeded,
  markSeeded,
  saveUsers,
  setUserBalance,
} from "./storage";
import { Asset, Transaction, User } from "./types";

const id = () => Math.random().toString(36).slice(2, 11);

export function seedIfNeeded() {
  if (typeof window === "undefined") return;
  if (isSeeded()) return;

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // Dummy users (password is "password" for all so the demo is easy)
  const users: User[] = [
    {
      id: "u_alice",
      firstName: "Alice",
      lastName: "Sharma",
      email: "alice@demo.io",
      password: "password",
      paymail: "alice@assetyzer.io",
      emailVerified: true,
      kybStatus: true,
      kybDetails: {
        businessName: "Sharma Holdings LLP",
        businessType: "Investment Firm",
        registrationNumber: "INV-22-918273",
        country: "India",
        address: "Sector 62, Noida",
      },
      createdAt: now - 30 * day,
    },
    {
      id: "u_bob",
      firstName: "Bob",
      lastName: "Verma",
      email: "bob@demo.io",
      password: "password",
      paymail: "bob@assetyzer.io",
      emailVerified: true,
      kybStatus: true,
      kybDetails: {
        businessName: "Verma Capital",
        businessType: "Real Estate",
        registrationNumber: "RE-21-552081",
        country: "India",
        address: "Greater Kailash, Delhi",
      },
      createdAt: now - 25 * day,
    },
    {
      id: "u_carol",
      firstName: "Carol",
      lastName: "Khan",
      email: "carol@demo.io",
      password: "password",
      paymail: "carol@assetyzer.io",
      emailVerified: true,
      kybStatus: true,
      kybDetails: {
        businessName: "Khan Fine Arts",
        businessType: "Art & Collectibles",
        registrationNumber: "ART-20-114902",
        country: "UAE",
        address: "DIFC, Dubai",
      },
      createdAt: now - 18 * day,
    },
  ];

  saveUsers(users);

  // Dummy assets
  const assets: Asset[] = [
    {
      id: "a_property1",
      contractTitle: "Marina Heights Apartment 12B",
      assetType: "Real Estate",
      symbol: "MRH",
      totalTokens: 10000,
      description:
        "2-bedroom luxury apartment in Marina Bay. Fractionalized into 10,000 tokens, each representing 0.01% ownership.",
      creatorId: "u_alice",
      contractAddress: generateContractAddress(),
      createdAt: now - 28 * day,
    },
    {
      id: "a_gold",
      contractTitle: "Vault Gold Bullion 1kg",
      assetType: "Commodity",
      symbol: "VGLD",
      totalTokens: 1000,
      description:
        "1 kilogram of LBMA-certified gold bullion held in a Singapore vault. 1 token = 1 gram.",
      creatorId: "u_bob",
      contractAddress: generateContractAddress(),
      createdAt: now - 22 * day,
    },
    {
      id: "a_art",
      contractTitle: "Sunset over Bombay - Original",
      assetType: "Fine Art",
      symbol: "ART1",
      totalTokens: 500,
      description:
        "Original oil-on-canvas piece by M. F. Hussain estate. 500 fractional tokens.",
      creatorId: "u_carol",
      contractAddress: generateContractAddress(),
      createdAt: now - 15 * day,
    },
  ];

  for (const a of assets) addAsset(a);

  // Initial balances - distribute some tokens
  setUserBalance("u_alice", "a_property1", 9000);
  setUserBalance("u_bob", "a_property1", 800);
  setUserBalance("u_carol", "a_property1", 200);

  setUserBalance("u_bob", "a_gold", 850);
  setUserBalance("u_alice", "a_gold", 120);
  setUserBalance("u_carol", "a_gold", 30);

  setUserBalance("u_carol", "a_art", 400);
  setUserBalance("u_alice", "a_art", 60);
  setUserBalance("u_bob", "a_art", 40);

  // Seed transactions
  const block = currentBlockHeight();
  const seedTxs: Transaction[] = [
    {
      id: id(),
      senderId: "u_alice",
      receiverId: "u_alice",
      assetId: "a_property1",
      amount: 10000,
      memo: "Initial mint - Marina Heights",
      nodeHash: generateNodeHash(),
      blockHeight: block - 1240,
      timestamp: now - 28 * day,
      type: "mint",
    },
    {
      id: id(),
      senderId: "u_alice",
      receiverId: "u_bob",
      assetId: "a_property1",
      amount: 800,
      memo: "Co-investment share",
      nodeHash: generateNodeHash(),
      blockHeight: block - 1100,
      timestamp: now - 26 * day,
      type: "transfer",
    },
    {
      id: id(),
      senderId: "u_alice",
      receiverId: "u_carol",
      assetId: "a_property1",
      amount: 200,
      memo: "Allocation for art gallery use",
      nodeHash: generateNodeHash(),
      blockHeight: block - 980,
      timestamp: now - 24 * day,
      type: "transfer",
    },
    {
      id: id(),
      senderId: "u_bob",
      receiverId: "u_bob",
      assetId: "a_gold",
      amount: 1000,
      memo: "Initial mint - Vault Gold",
      nodeHash: generateNodeHash(),
      blockHeight: block - 850,
      timestamp: now - 22 * day,
      type: "mint",
    },
    {
      id: id(),
      senderId: "u_bob",
      receiverId: "u_alice",
      assetId: "a_gold",
      amount: 120,
      memo: "Settlement for joint deal",
      nodeHash: generateNodeHash(),
      blockHeight: block - 720,
      timestamp: now - 20 * day,
      type: "transfer",
    },
    {
      id: id(),
      senderId: "u_bob",
      receiverId: "u_carol",
      assetId: "a_gold",
      amount: 30,
      memo: "Anniversary gift",
      nodeHash: generateNodeHash(),
      blockHeight: block - 600,
      timestamp: now - 18 * day,
      type: "transfer",
    },
    {
      id: id(),
      senderId: "u_carol",
      receiverId: "u_carol",
      assetId: "a_art",
      amount: 500,
      memo: "Initial mint - Sunset over Bombay",
      nodeHash: generateNodeHash(),
      blockHeight: block - 450,
      timestamp: now - 15 * day,
      type: "mint",
    },
    {
      id: id(),
      senderId: "u_carol",
      receiverId: "u_alice",
      assetId: "a_art",
      amount: 60,
      memo: "Friends and family round",
      nodeHash: generateNodeHash(),
      blockHeight: block - 320,
      timestamp: now - 10 * day,
      type: "transfer",
    },
    {
      id: id(),
      senderId: "u_carol",
      receiverId: "u_bob",
      assetId: "a_art",
      amount: 40,
      memo: "Collector pre-sale",
      nodeHash: generateNodeHash(),
      blockHeight: block - 180,
      timestamp: now - 6 * day,
      type: "transfer",
    },
  ];

  seedTxs.forEach(addTransaction);

  markSeeded();
}
