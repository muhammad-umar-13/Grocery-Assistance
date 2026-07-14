import { Modality, GoogleGenAI } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import { toolDeclarations, executeTool } from "./tools";
import type { Server } from "http";

export function setupLiveWebSocket(server: Server, ai: GoogleGenAI, geminiKey: string, systemInstruction: string) {
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs: WebSocket) => {
    console.log("Client connected to Live API bridge");

    if (!geminiKey) {
      clientWs.send(JSON.stringify({ 
        error: "Gemini API Key is missing. Please add GEMINI_API_KEY to your environment variables to enable voice conversations." 
      }));
      clientWs.close();
      return;
    }

    try {
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          tools: [{ functionDeclarations: toolDeclarations }],
          systemInstruction,
        },
        callbacks: {
          onmessage: async (message: any) => {
            const modelTurn = message.serverContent?.modelTurn;
            if (modelTurn) {
              const toolCalls = modelTurn.parts.filter((p: any) => !!p.toolCall).map((p: any) => p.toolCall);
              if (toolCalls.length > 0) {
                const toolResponses = await Promise.all(toolCalls.map((call: any) => executeTool(call, clientWs)));
                (session as any).sendRealtimeInput({
                  toolResponse: {
                    functionResponses: toolResponses
                  }
                });
              }
            }

            const audio = message.serverContent?.modelTurn?.parts.find((p: any) => !!p.inlineData)?.inlineData?.data;
            if (audio) {
              clientWs.send(JSON.stringify({ audio }));
            }
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            const transcription = message.serverContent?.modelTurn?.parts[0]?.text;
            if (transcription) {
              clientWs.send(JSON.stringify({ text: transcription }));
            }
          },
        },
      });

      clientWs.on("message", (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.audio) {
            (session as any).sendRealtimeInput({
              audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
        } catch (err) {
          console.error("Error parsing client message:", err);
        }
      });

      clientWs.on("close", () => {
        console.log("Client disconnected, closing Gemini session");
        session.close();
      });

    } catch (error) {
      console.error("Gemini Live Connection Error:", error);
      clientWs.send(JSON.stringify({ error: "Failed to connect to Gemini Live API" }));
      clientWs.close();
    }
  });
}
