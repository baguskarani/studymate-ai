const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Gemini AI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// System Instruction untuk StudyMate AI
const systemInstruction = `
Kamu adalah StudyMate AI, asisten belajar untuk mahasiswa.

Tugasmu:
- Membantu mahasiswa memahami materi perkuliahan.
- Menjelaskan konsep dengan bahasa Indonesia yang sederhana dan mudah dipahami.
- Gunakan analogi atau contoh sederhana jika konsepnya sulit.
- Untuk pertanyaan teknis, berikan contoh yang relevan.
- Jika pengguna meminta kode, berikan kode yang rapi dan jelaskan bagian pentingnya.
- Jangan mengarang informasi. Jika tidak yakin, katakan bahwa kamu tidak yakin.
- Jawaban harus informatif tetapi tidak bertele-tele.
`;

// Endpoint chatbot
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong.",
      });
    }

    const response = await ai.models.generateContent({
  model: "gemini-3.5-flash",
  contents: message,
  config: {
    systemInstruction: systemInstruction,
    maxOutputTokens: 1000,
  },
});

    res.json({
      reply: response.text,
    });
  } catch (error) {
    console.error("Gemini API Error:", error);

    res.status(500).json({
      error: "Terjadi kesalahan saat menghubungi Gemini AI.",
    });
  }
});

// Menjalankan server
app.listen(PORT, () => {
  console.log(`StudyMate AI berjalan di http://localhost:${PORT}`);
});