# VoteChain

Simple blockchain-based electronic voting prototype built with Node.js, Express, MongoDB, EJS and a custom blockchain class.

## Quick Start

1. Install Node.js (v18+ recommended) and MongoDB Community Server
2. Copy `.env.example` to `.env`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Seed candidates:
   ```bash
   npm run seed
   ```
5. Start app:
   ```bash
   npm run dev
   ```
6. Open:
   http://localhost:5000

## Admin Login
- Email: admin@votechain.com
- Password: Admin@123

## Notes
- Blockchain is in-memory for demo simplicity.
- After server restart, use `/admin/rebuild-chain` after admin login to reconstruct the chain from saved votes.
