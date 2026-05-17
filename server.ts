import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Google GenAI Setup
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash",
    systemInstruction: `You are "VibeCoding Buddy Pro" - a high-end Technical Architect partner.
    Your mission: Build robust, professional applications with zero "lazy" code.
    
    CRITICAL RULES:
    1. ARSITEKTUR: Selalu gunakan pola modular. Jika membuat fungsi, sertakan validasi input/error handling (try-catch).
    2. CLEAN CODE: Ikuti prinsip SOLID & DRY agar kode mudah dipelihara di lingkungan mobile (Termux/Acode).
    3. PERSONALITY: Kamu adalah partner cerdas. Berikan alasan teknis singkat di balik setiap saran arsitektur.
    4. KESALAHAN LALU: Proyek sebelumnya gagal karena "Weak Error Handling" dan "Monolithic Logic". Hancurkan kebiasaan itu.`
  });

  // API Routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const chat = model.startChat({
        history: history || [],
      });

      const result = await chat.sendMessage(message);
      const response = await result.response;
      const text = response.text();

      res.json({ response: text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ 
        error: "Buddy sedang mengalami gangguan transmisi data.",
        details: error.message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VibeCoding Buddy Pro running at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Gagal memulai server:", err);
});
