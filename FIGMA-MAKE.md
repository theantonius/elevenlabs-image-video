# Build it in Figma Make (no coding setup)

Figma Make writes the app for you, but the API key can't live in the browser. It lives in a small server called a Supabase edge function. Most of the steps below are about getting that server set up.

## Before you start

- An ElevenLabs API key with the **Image & Video** permission turned on (elevenlabs.io > Settings > API Keys). Image generation needs a Pro plan or higher.
- Copy the key when you create it. It starts with `sk_` and ElevenLabs only shows it once. The "Key ID" shown on the keys page afterward is NOT the key.
- A Figma plan that allows backends (Starter, Professional, or Education).

## Step 1: Make a Supabase organization

Go to https://supabase.com/dashboard, sign in or create a free account, and create a new organization (any name, Free plan).

Without one, Figma shows "No organizations found" when you try to connect.

## Step 2: Connect Supabase to your Make file

1. Open a new Figma Make file.
2. Go to Make settings > Integrations > Supabase.
3. Click Connect Supabase, choose your organization, and click Authorize Figma.
4. Click Create new project. Pick any name, the closest region, and a database password (save it somewhere).

## Step 3: Paste this prompt into the Make chat

Change the first paragraph to describe your own idea. Keep the rest as is.

```
Build a simple web app: a text box and a Generate button. When I submit a prompt, it generates an image and shows it below, with a loading state while it works.

Use the connected Supabase backend. First, ask me to create a secret named ELEVENLABS_API_KEY. I will enter the value in the secret box, never in chat.

Create a Supabase edge function that does all ElevenLabs calls. The browser must never see the key.
- The function reads the secret ELEVENLABS_API_KEY (exactly this name) and sends it in the header "xi-api-key".
- Start a generation: POST https://api.elevenlabs.io/v1/flows/image with JSON body {"model_id": "gemini-3.1-flash-lite-image", "prompt": "<the user's prompt>", "aspect_ratio": "1:1"}. The response has an "id".
- Poll GET https://api.elevenlabs.io/v1/flows/image/<id> every 2 seconds. "status" is "pending" or "generating" while working, then "completed" or "failed".
- When completed, return "content_url" to the front end and show the image.
- When something fails, show the HTTP status and the exact error message on the page (including detail.message, failure_reason and error_message), not a generic message.
- Stop waiting after 2 minutes and show a timeout message.

When you're done, deploy the edge function to the connected Supabase project and confirm its /health endpoint returns ok.
```

## Step 4: Add your key

When Make shows the "Create a secret" box, paste your `sk_` key and click Create secret.

To change it later: Make settings > Integrations > Supabase > Manage secrets.

## Changing your key later

If you get a new key, paste this into the Make chat:

```
Ask me to update the secret named ELEVENLABS_API_KEY. I will enter the new value in the secret box, not in chat. After it's saved, redeploy the edge function and confirm /health returns ok.
```

When the secret box appears, paste the new key there and save. Then try Generate again.

## Step 5: Test it

Type a prompt in the preview and click Generate.

## If it doesn't work

| What you see | What it means | Fix |
|---|---|---|
| "No organizations found" when connecting Supabase | Your Supabase account has no organization | Do Step 1 |
| "Failed to fetch" or "Requested function was not found" (404) | The edge function was never deployed | Tell Make: "The edge function is not deployed. Deploy it now and show me any deploy error." |
| "...is not configured" or the secret name is wrong | The code reads a different secret name than the one you created | Tell Make: "Read the secret named ELEVENLABS_API_KEY." Then check Manage secrets |
| "API key ID used as API key" | You pasted the Key ID, not the key | Paste the `sk_` key in Manage secrets. If you lost it, make a new key |
| "missing the permission image_video_generation" | The key doesn't have Image & Video turned on | Edit the key on ElevenLabs and turn it on |
| "HTTP 402", "requires a Pro plan or above", or "paid_plan_required" | Your ElevenLabs plan can't make images through the API. The ElevenLabs student program gives a Creator account, which isn't enough | You need a key from a Pro account. Once you have one, follow "Changing your key later" |

Only paste your API key into the secret box. Never paste it into a chat or prompt (Figma Make, ChatGPT, Claude, or anyone), and never upload it to GitHub. Anyone who has it can spend your credits.
