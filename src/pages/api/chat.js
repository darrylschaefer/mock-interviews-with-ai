require("dotenv").config({ path: "./.env" });

const Groq = require("groq-sdk");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { AssemblyAI } = require("assemblyai");

// Fix: initialize client!
const assemblyaiClient = new AssemblyAI({
  apiKey: process.env.ASSEMBLYAI_API_KEY,
});

module.exports = async function handler(req, res) {
  const sessionResponse = {
    transcription: null,
    chatResponse: null,
    messages: null,
  };

  try {
    sessionResponse.messages = Array.isArray(req.body.messages)
      ? [...req.body.messages]
      : [];

    if (req.body.audio) {
      const audio = req.body.audio;
      const parts = audio.split(",");
      if (parts.length < 2) throw new Error("Invalid audio data");
      const base64 = parts[1];
      console.log("received audio base64 length:", base64.length);
      console.log("audio base64 start:", base64.slice(0,100));

      const buf = Buffer.from(base64, "base64");

      // Write buffer to a temporary file for streaming
      const tmpDir = os.tmpdir();
      const tmpFile = path.join(tmpDir, `audio_${Date.now()}.webm`);
      fs.writeFileSync(tmpFile, buf);
      console.log("saved audio debug file to:", tmpFile);

      try {
        // Submit transcription request
        const transcription = await assemblyaiClient.transcripts.transcribe({
          audio: tmpFile,
          speech_model: "universal",
        });

        // Polling until completion
        let status = transcription.status;
        let transcriptText = "";
        while (status === "processing" || status === "queued") {
          await new Promise(res => setTimeout(res, 2000)); // wait 2s
          const polling = await assemblyaiClient.transcripts.get(transcription.id);
          status = polling.status;
          transcriptText = polling.text;
          if (status === "error") {
            throw new Error(`AssemblyAI transcription error: ${polling.error}`);
          }
        }

        sessionResponse.transcription = transcriptText;
        console.log("did i print", transcriptText);

        if (transcriptText && transcriptText.trim().length > 0) {
          sessionResponse.messages.push({
            role: "user",
            content: transcriptText,
          });
        } else {
          sessionResponse.messages.push({
            role: "user",
            content: "Unable to transcribe audio.",
          });
        }
      } finally {
        // Clean up temp file
        fs.unlinkSync(tmpFile);
      }
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: "GROQ_API_KEY is not set" });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const chatCompletion = await groq.chat.completions.create({
      messages: sessionResponse.messages,
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 1000,
    });

    const aiResponse = chatCompletion.choices?.[0]?.message?.content || "";

    sessionResponse.messages.push({
      role: "assistant",
      content: aiResponse,
    });

    sessionResponse.chatResponse = chatCompletion.choices;

    const responsePayload = {
      ...sessionResponse,
      textResponse: aiResponse,
    };

    res.status(200).json(responsePayload);
  } catch (err) {
    console.log("Error creating chat completion:", err.message || err);
    return res.status(500).json({ error: err.message });
  }
};
