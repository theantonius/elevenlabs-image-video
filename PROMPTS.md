# Prompts for students

## Option A: run it on your own computer with an AI helper

Copy this into ChatGPT or Claude. Fill in your computer type.

```
I'm a design student. Help me set up and run this project on my computer:
https://github.com/theantonius/elevenlabs-image-video

I'm on a [Mac / Windows] computer. Read the README in the repo and walk me through it one step at a time. After each step, wait for me to tell you what happened before giving the next one. Assume I have never used the Terminal before.

I have an ElevenLabs API key, but I will NOT paste it into this chat. When we get to that step, tell me how to put it in the .env file myself.
```

## Option B: build it in Figma Make

First connect Supabase to your Make file. Add your ElevenLabs key in the secrets field Figma Make gives you, named ELEVENLABS_API_KEY. Never paste the key into the prompt.

Then copy this prompt and change the first paragraph to describe what YOU want to make.

```
[Describe your app here. Example: A mood board maker. I type a word, it makes an image, and the images collect in a grid I can rearrange.]

How image generation should work:
- Use the Supabase backend. Create an edge function that does the ElevenLabs calls. The browser must never see the API key.
- The edge function reads the key from the secret ELEVENLABS_API_KEY and sends it in the header "xi-api-key".
- Start a generation: POST https://api.elevenlabs.io/v1/flows/image with JSON body {"model_id": "gemini-3.1-flash-lite-image", "prompt": "<the user's prompt>", "aspect_ratio": "1:1"}. The response has an "id".
- Check it: GET https://api.elevenlabs.io/v1/flows/image/<id> every 2 seconds. "status" is "pending" or "generating" while it works, then "completed" or "failed".
- When completed, the image URL is in "content_url". Send that URL to the front end and show the image. The URL expires after about an hour.
- When failed, show "failure_reason" and "error_message" to the user.
- Show a loading state while waiting. Stop waiting after 2 minutes.
```
