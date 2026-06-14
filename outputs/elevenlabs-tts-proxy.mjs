import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

function loadLocalEnv() {
  const envPaths = [join(process.cwd(), ".env"), join(root, "..", ".env")];
  for (const envPath of envPaths) {
    if (!existsSync(envPath)) {
      continue;
    }

    const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
        continue;
      }

      const [key, ...rest] = trimmed.split("=");
      if (!key || process.env[key]) {
        continue;
      }

      process.env[key] = rest.join("=").replace(/^['"]|['"]$/g, "");
    }
  }
}

loadLocalEnv();

const port = Number(process.env.PORT || 4173);
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID || "gHu9GtaHOXcSqFTK06ux";
const voiceLabel = process.env.ELEVENLABS_VOICE_LABEL || "Indian female voice";
const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";

function getElevenLabsApiBaseUrl(key) {
  if (process.env.ELEVENLABS_API_BASE_URL) {
    return process.env.ELEVENLABS_API_BASE_URL.replace(/\/$/, "");
  }

  if (key?.endsWith("_residency_in")) {
    return "https://api.in.residency.elevenlabs.io/v1";
  }

  return "https://api.elevenlabs.io/v1";
}

const apiBaseUrl = getElevenLabsApiBaseUrl(apiKey);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  response.end(JSON.stringify(body));
}

function sendOptions(response) {
  response.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  });
  response.end();
}

async function readRequestJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString("utf8");
  return body ? JSON.parse(body) : {};
}

async function handleAudio(request, response) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Use POST for audio generation." });
    return;
  }

  if (!apiKey) {
    sendJson(response, 503, {
      error: "ELEVENLABS_API_KEY is not configured on the server."
    });
    return;
  }

  let body;
  try {
    body = await readRequestJson(request);
  } catch (error) {
    sendJson(response, 400, { error: "Request body must be valid JSON." });
    return;
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) {
    sendJson(response, 400, { error: "Missing briefing text." });
    return;
  }

  if (text.length > 5000) {
    sendJson(response, 400, { error: "Briefing text is too long for this demo endpoint." });
    return;
  }

  const elevenLabsResponse = await fetch(
    `${apiBaseUrl}/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg"
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.58,
          similarity_boost: 0.76,
          style: 0.18,
          use_speaker_boost: true
        }
      })
    }
  );

  if (!elevenLabsResponse.ok) {
    const errorText = await elevenLabsResponse.text();
    sendJson(response, elevenLabsResponse.status, {
      error: "ElevenLabs speech generation failed.",
      detail: errorText.slice(0, 500)
    });
    return;
  }

  const audio = Buffer.from(await elevenLabsResponse.arrayBuffer());
  response.writeHead(200, {
    "Content-Type": "audio/mpeg",
    "Content-Length": audio.length,
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*"
  });
  response.end(audio);
}

function handleVoiceConfig(response) {
  sendJson(response, 200, {
    provider: "ElevenLabs",
    voiceLabel,
    hasCustomVoice: Boolean(process.env.ELEVENLABS_VOICE_ID),
    modelId,
    residency: apiBaseUrl.includes(".residency.")
  });
}

async function handleStatic(request, response) {
  const requestUrl = new URL(request.url || "/", `http://127.0.0.1:${port}`);
  const cleanPath = normalize(requestUrl.pathname === "/" ? "/ai-lead-briefing-prototype.html" : requestUrl.pathname);

  if (cleanPath.includes("..")) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const filePath = join(root, cleanPath);
    const data = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream"
    });
    response.end(data);
  } catch (error) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = createServer((request, response) => {
  if (request.method === "OPTIONS") {
    sendOptions(response);
    return;
  }

  if ((request.url || "").startsWith("/api/lead-briefing-audio")) {
    handleAudio(request, response).catch((error) => {
      sendJson(response, 500, {
        error: "Audio generation failed.",
        detail: error.message
      });
    });
    return;
  }

  if ((request.url || "").startsWith("/api/voice-config")) {
    handleVoiceConfig(response);
    return;
  }

  handleStatic(request, response).catch((error) => {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(error.message);
  });
});

server.on("error", (error) => {
  console.error(`Unable to start local proxy on 127.0.0.1:${port}: ${error.message}`);
  process.exit(1);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`AI Lead Briefing prototype running at http://127.0.0.1:${port}/`);
  console.log(apiKey ? "ElevenLabs voice: enabled" : "ElevenLabs voice: disabled until ELEVENLABS_API_KEY is set");
  console.log(`ElevenLabs API: ${apiBaseUrl}`);
  console.log(`ElevenLabs voice label: ${voiceLabel}`);
});
