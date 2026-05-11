# Assetyzer — Blockchain Asset Tokenization Platform (MVP)

A Next.js implementation of the dissertation project *"A Blockchain-Based Asset
Tokenization Platform"* by Mohd Jaseemuddin Naseem. This is a functional MVP rebuilt
from the original SvelteKit + Go + AWS + BSV stack into a single-process Next.js app
that runs entirely in the browser — no servers, no databases, no setup required.

## What it does

- **Authentication** — register, email verification (demo code `123456`), login, logout
- **KYB onboarding** — business name, type, registration number, address
- **Asset minting** — create tokenized assets via a smart-contract-style flow
- **Token transfers** — send tokens peer-to-peer using paymail addresses
- **Receive** — share paymail and QR code with senders
- **Trading** — propose token-for-token swaps with expiry, atomic settlement on accept
- **Payment requests** — request tokens from another paymail, recipient pays in one click
- **Transaction ledger** — every operation produces an immutable node hash + block height
- **Dashboard** — portfolio summary, holdings, recent activity, quick actions

Everything persists in `localStorage`. A mock BSV ledger generates 64-char node hashes
and block heights so the UX feels real.

## Demo accounts

Three users are seeded on first load. Password is `password` for all of them.

| Email           | Paymail              | Holds                                      |
| --------------- | -------------------- | ------------------------------------------ |
| alice@demo.io   | alice@assetyzer.io   | 9000 MRH · 120 VGLD · 60 ART1              |
| bob@demo.io     | bob@assetyzer.io     | 800 MRH · 850 VGLD · 40 ART1               |
| carol@demo.io   | carol@assetyzer.io   | 200 MRH · 30 VGLD · 400 ART1               |

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

To reset all demo data, use Settings → Reset everything, or run
`localStorage.clear()` from the browser console.

## Project structure

```
src/
├── app/
│   ├── page.tsx                     # landing
│   ├── auth/
│   │   ├── login/                   # login
│   │   ├── register/                # register
│   │   ├── verify/                  # email verification (code 123456)
│   │   └── kyb/                     # KYB form
│   └── dashboard/
│       ├── page.tsx                 # overview
│       ├── assets/                  # your holdings + all platform assets
│       ├── create-asset/            # mint a new tokenized asset
│       ├── send/                    # transfer tokens via paymail
│       ├── receive/                 # paymail + QR code
│       ├── trade/                   # peer-to-peer trade proposals
│       ├── requests/                # payment requests
│       ├── transactions/            # immutable ledger
│       └── settings/                # profile, password, KYB, reset
├── components/                      # Sidebar, Modal, Toast, Logo
└── lib/
    ├── types.ts                     # User, Asset, Transaction, Trade, PaymentRequest
    ├── storage.ts                   # localStorage helpers
    ├── blockchain.ts                # mock node-hash + block-height generator
    ├── seed.ts                      # initial users / assets / balances / transactions
    ├── format.ts                    # number / date formatters
    └── auth-context.tsx             # session provider
```

## Mapping back to the dissertation

| Module from the paper                | Implementation                                       |
| ------------------------------------ | ---------------------------------------------------- |
| User Authentication & KYB Module     | `/auth/register`, `/auth/verify`, `/auth/login`, `/auth/kyb` |
| Dashboard Module                     | `/dashboard`                                         |
| Token Transfer Module                | `/dashboard/send` (with review modal)                |
| Token Receiving Module               | `/dashboard/receive` (with QR generation)            |
| Token Trading Module                 | `/dashboard/trade` (atomic swap on accept)           |
| Asset Creation Module                | `/dashboard/create-asset` (mint flow)                |
| Payment Requests                     | `/dashboard/requests`                                |
| Blockchain Integration Layer         | `lib/blockchain.ts` (mock node hashes, block height) |
| Data Layer (AWS in the paper)        | `lib/storage.ts` (localStorage in this MVP)          |

## Notes

- The "blockchain" is simulated. Node hashes and block heights are random — useful for
  demo screenshots but not real proofs.
- The "verification email" is fake. Any 4-6 digit code works (try `123456`).
- Password storage is plaintext in `localStorage`. **Demo only — do not deploy.**
