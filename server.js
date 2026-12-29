import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(here, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/generate", async (req, res) => {
  const { kind, idea } = req.body ?? {};
  if (!["app", "game"].includes(kind) || typeof idea !== "string" || idea.trim().length < 8) {
    return res.status(400).json({ error: "Choose an app or game and describe your idea in at least 8 characters." });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI is not connected yet. Add OPENAI_API_KEY as a server secret, then try again." });
  }
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are CreateAI, a practical software prototyping assistant. Turn the user's idea into a clear build specification and a runnable first prototype plan. Be honest about what is implemented versus planned. Include: title, summary, core_features (array), screens (array), user_flow (array), starter_code (string; concise self-contained HTML/CSS/JS when suitable), next_steps (array), and limitations (array). Return valid JSON only." },
        { role: "user", content: `Create a ${kind} from this idea: ${idea.trim()}` }
      ],
      response_format: { type: "json_object" }
    });
    const output = JSON.parse(response.choices[0].message.content || "{}");
    res.json({ result: output });
  } catch (error) {
    console.error("Generation failed:", error?.message || error);
    res.status(500).json({ error: "Generation failed. Check the server logs and API configuration." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log(`CreateAI running on port ${port}`));
