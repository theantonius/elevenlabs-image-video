// Tiny local server: serves the page and turns a prompt into an image via ElevenLabs.
//
// Why a server at all? The API key must never reach the browser, or anyone could copy it
// and spend your credits. The page talks to this server, and only this server talks to ElevenLabs.
// (In Figma Make, a Supabase edge function plays this role. See FIGMA-MAKE.md.)
//
// Key rules learned the hard way:
// - The key starts with "sk_" and is shown only once. The "Key ID" on the ElevenLabs keys page is NOT the key.
// - The key needs the "Image & Video" permission, on a Pro plan or higher.
//
// Loads ELEVENLABS_API_KEY from .env into the process environment before the SDK is imported.
import http from "node:http";
import { readFile } from "node:fs/promises";

process.loadEnvFile(new URL("./.env", import.meta.url));
const { ElevenLabsClient } = await import("@elevenlabs/elevenlabs-js");
const elevenlabs = new ElevenLabsClient();

const PORT = process.env.PORT || 3000;
const MODEL = "gemini-3.1-flash-lite-image"; // fastest, cheapest Gemini image model
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(prompt) {
  const { id } = await elevenlabs.flows.image.create({ modelId: MODEL, prompt, aspectRatio: "1:1" });
  const started = Date.now();
  while (Date.now() - started < 120_000) {
    await sleep(2000); // docs: poll images no more than once every 2 seconds
    const result = await elevenlabs.flows.image.get(id);
    if (result.status === "completed") return { url: result.contentUrl, ms: Date.now() - started };
    if (result.status === "failed") throw new Error(`${result.failureReason}: ${result.errorMessage}`);
  }
  throw new Error("Timed out after 2 minutes");
}

http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(await readFile(new URL("./public/index.html", import.meta.url)));
    }
    if (req.method === "POST" && req.url === "/generate") {
      let body = "";
      for await (const chunk of req) body += chunk;
      const prompt = (JSON.parse(body).prompt || "").trim();
      if (!prompt) throw new Error("Prompt is empty");
      const out = await generate(prompt);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(out));
    }
    res.writeHead(404).end("Not found");
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
}).listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
