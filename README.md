# ElevenLabs Image & Video Starter

Type a prompt, press Generate, get an image. Uses the ElevenLabs Image API with the fast `gemini-3.1-flash-lite-image` model.

**Not technical? Build it in Figma Make instead:** see [FIGMA-MAKE.md](FIGMA-MAKE.md). No install needed.

The rest of this page is for running it on your own computer with Node.js.

## What you need

- Node.js 20.12 or newer (https://nodejs.org)
- An ElevenLabs API key with the **Image & Video** permission turned on (https://elevenlabs.io/app/settings/api-keys). Copy it when you create it: it starts with `sk_` and is shown only once. The "Key ID" on the keys page is not the key.
- An ElevenLabs plan that includes image generation (Pro or higher)

## Setup

```
git clone https://github.com/theantonius/elevenlabs-image-video
cd elevenlabs-image-video
npm install
cp .env.example .env
```

Open `.env` in a text editor and paste your key after `ELEVENLABS_API_KEY=`. Save it.

Never share your key, never paste it into a chat with an AI, and never commit `.env` to GitHub (it is already in `.gitignore`).

## Run

```
npm start
```

Open http://localhost:3000

Stop the server with Ctrl+C. If you change `.env`, stop and start the server again.

## Common errors

- `API key ID used as API key`: you pasted the Key ID. Paste the `sk_` key instead, or make a new key.
- `missing the permission image_video_generation`: edit your API key on ElevenLabs and turn on Image & Video.
- `paid_plan_required` or HTTP 402 "requires a Pro plan or above": the account plan can't make images through the API. ElevenLabs student accounts are Creator, not Pro, so use a key from a Pro account.
- `ENOENT ... .env`: you skipped `cp .env.example .env`.
- `process.loadEnvFile is not a function`: your Node.js is too old. Install the current LTS.

## How it works

- `public/index.html` is the page: a text box and a button.
- `server.mjs` is a small Node server. It reads your key from `.env`, sends the prompt to `POST https://api.elevenlabs.io/v1/flows/image`, checks `GET /v1/flows/image/{id}` every 2 seconds until the image is ready, and sends the image URL back to the page.
- The key stays on the server. It never goes to the browser.
