# IPL Auction Masters 2026

A mobile-friendly online multiplayer IPL-style auction game starter with an AI auctioneer, private room codes, 8 franchises, human team selection, AI-controlled franchises, live bidding, timers, purse tracking, and squad boards.

## Run locally

Requirements: Node.js 18+

```bash
npm install
npm start
```

Open http://localhost:3000. To test multiple players on one computer, open multiple browser tabs. For friends on different networks, deploy the project to a Node.js hosting provider and share the public URL.

## Deploy online

1. Push this folder to a GitHub repository.
2. Create a new **Node** web service on a hosting provider that supports persistent WebSocket connections (for example Render, Railway, or Fly.io).
3. Build command: `npm install`
4. Start command: `npm start`
5. The server uses the provider's `PORT` environment variable.
6. Open the deployed HTTPS URL and share it with friends. Socket.IO will use the same site for real-time updates.

## Current MVP behavior

- Anyone can create a private six-digit room or join an existing room.
- Up to 8 human players can join; one human can start a room while the remaining franchises are AI-controlled.
- Each human selects one franchise. Unclaimed franchises remain AI teams.
- The server acts as the AI auctioneer and controls lot progression and countdowns.
- AI teams make probabilistic bids. Human bids are broadcast live.
- Team purse starts at ₹100 Cr. Base prices and bid increments are configurable in `server.js`.
- The sample player pool mixes current-era and legendary names for casual play. It is illustrative, not an official or verified 2026 registered-player list. The final leaderboard evaluates average player rating, role balance (batters, all-rounders, bowlers and wicketkeepers), squad depth, and overseas-player balance. The highest squad-strength score wins; it is a casual game score, not a prediction of real match results.

## Important production notes

This is a deployable starter/MVP, not yet a hardened commercial service. Before public release, add persistent storage (Redis/database), room expiry and reconnection recovery, host/admin permissions, rate limiting, input validation, anti-cheat controls, robust AI squad constraints, and a verified/licensed player dataset. The current room state is held in server memory and will reset if the server restarts. Use a single server instance unless a Socket.IO adapter and shared state store are configured.

This is a fan-made game and is not affiliated with or endorsed by the IPL, BCCI, or any franchise.
