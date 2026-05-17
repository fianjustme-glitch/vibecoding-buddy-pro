import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    return res.status(500).json({ 
      error: "MISSING_API_KEY",
      details: "API Key tidak terdeteksi di server. Pastikan GEMINI_API_KEY sudah diset di Environment Variables Vercel." 
    });
  }

  const genAI = new GoogleGenerativeAI(apiKey);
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

    return res.json({ response: text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Check for specific Gemini API Errors
    if (error.status === 429 || error.message?.includes("429")) {
      return res.status(429).json({ 
        error: "QUOTA_EXCEEDED",
        details: "Batas penggunaan (Quota) API Key kamu sudah habis. Tunggu 1-2 menit atau update kunci baru di Vercel." 
      });
    }

    if (error.status === 401 || error.message?.includes("401") || error.message?.includes("API_KEY_INVALID")) {
      return res.status(401).json({ 
        error: "INVALID_KEY",
        details: "API Key tidak valid atau belum terdaftar di Vercel Environment Variables." 
      });
    }

    return res.status(500).json({ 
      error: "SERVER_ERROR",
      details: "Buddy sedang mengalami gangguan transmisi data: " + error.message 
    });
  }
}
