# Bunny

1-on-1 video chat with screen sharing and text chat. No accounts, no installs — create a room, share the link, talk.

## Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS 4, TypeScript
- **Backend**: Custom Express server with Socket.IO (no separate API server)
- **Real-time**: WebRTC for media, Socket.IO for signaling + chat
- **Deployment**: Railway (single process serves everything)

## Architecture

```
server/index.ts          Express + Socket.IO + Next.js handler
  └─ server/rooms.ts     Room state, signaling relay, chat, screen share, disconnect grace period

src/app/
  ├─ page.tsx            Home — create or join a room
  └─ room/[id]/page.tsx  Room — video, screen share, text chat

src/components/
  ├─ CreateRoom.tsx      Room creation form on home page
  ├─ JoinPrompt.tsx      Name entry before joining a room
  ├─ WebcamPanel.tsx     Local + remote webcam feeds (host can kick)
  ├─ WebcamFeed.tsx      Single video element with name overlay
  ├─ SharedScreen.tsx    Screen share display area
  ├─ VolumeSlider.tsx    Reusable mute toggle + volume range slider
  ├─ AspectToggle.tsx    Webcam aspect ratio toggle (square/portrait/landscape)
  ├─ TextChat.tsx        Chat sidebar
  ├─ Toast.tsx           Toast notifications
  └─ PermissionError.tsx Camera/mic permission error screen

src/hooks/
  ├─ useSocket.ts        Socket.IO client singleton, reconnect state
  ├─ useMediaStream.ts   getUserMedia, audio/video toggle
  ├─ useWebRTC.ts        RTCPeerConnection, perfect negotiation, remote streams
  ├─ useScreenShare.ts   getDisplayMedia, track management, signaling
  ├─ useChat.ts          Chat message send/receive via Socket.IO
  └─ useKeyboardShortcuts.ts  M (mute), V (video), F (fullscreen)
```

There is no separate REST API. The only REST endpoint is `GET /api/ice-config`, which serves TURN/STUN credentials to the client. Everything else goes through Socket.IO.

## Running locally

```bash
npm install
npm run dev
```

Opens on `http://localhost:3000`. Open two browser tabs to test a call.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default 3000, Railway sets 8080) |
| `TURN_URLS` | No | Comma-separated TURN server URLs |
| `TURN_USERNAME` | No | TURN credential username |
| `TURN_CREDENTIAL` | No | TURN credential password |

Without TURN configured, connections rely on STUN only — this works on most networks but fails behind restrictive NATs/firewalls.

## Deployment (Railway)

Railway auto-deploys from the connected git repo, or deploy manually:

```bash
railway up --detach
```

Build and start commands (configured in Railway or `package.json`):

```bash
npm run build      # next build
npm start          # NODE_ENV=production ts-node server/index.ts
```

Single process on a single port — Express serves Socket.IO and Next.js together.

## Room behavior

- Rooms are created on first join, deleted when empty
- Max 2 users per room
- First user to join becomes the **host** and can kick the other participant
- 20-second grace period on disconnect before removal (allows page refresh)
- Stale empty rooms are cleaned up after 1 hour
- All room state is in-memory — lost on server restart/deploy

## Known limitations

- **STUN-only by default** — connections fail behind restrictive NATs without a TURN server
- **No persistent storage** — rooms are in-memory, lost on deploy
- **No authentication** — anyone with the room link can join
- **No mobile optimization** — layout assumes desktop viewport
- **Screen share audio** — only works in Chromium browsers (Chrome, Edge)
