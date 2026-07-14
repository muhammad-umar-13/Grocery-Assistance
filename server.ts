import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import { createServer } from "http";
import { setupLiveWebSocket } from "./server/liveSession";

dotenv.config();

let currentSystemInstruction = "";
try {
  currentSystemInstruction = fs.readFileSync(path.join(process.cwd(), "SYSTEM_PROMPT.md"), "utf8");
} catch (err) {
  console.error("Failed to load SYSTEM_PROMPT.md, using minimal fallback", err);
  currentSystemInstruction = "You are a helpful grocery assistant.";
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  const PORT = 3000;

  app.use(express.json());

  const geminiKey = process.env.GEMINI_API_KEY || "";
  const ai = new GoogleGenAI({ 
    apiKey: geminiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });

  setupLiveWebSocket(server, ai, geminiKey, currentSystemInstruction);

  app.get("/api/system-prompt", (req, res) => {
    res.json({ prompt: currentSystemInstruction });
  });

  app.post("/api/parse-item", async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Parse into grocery item: "${text}".`,
        config: {
          systemInstruction: "Extract grocery details from English or Urdu/Roman Urdu text. Always provide 'name' in English and 'urduName' in Urdu script (e.g., 'دودھ' for Milk).",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Item name in English" },
              urduName: { type: Type.STRING, description: "Item name in Urdu script" },
              category: { 
                type: Type.STRING, 
                enum: ["Produce", "Dairy", "Meat", "Bakery", "Pantry", "Frozen", "Cleaning", "Personal Care", "Medicine", "Other"]
              },
              quantity: { type: Type.NUMBER },
              notes: { type: Type.STRING }
            },
            required: ["name", "urduName", "category", "quantity"]
          }
        }
      });

      const parsedItem = JSON.parse(response.text || "{}");
      res.json(parsedItem);
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to parse item" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
