// This API access point is for parsing the user's interview answers and providing feedback.

require("dotenv").config({
    path: "./.env",
  });
  
  const Groq = require("groq-sdk");
  
  export default async function handler(req, res) {
    const conversationMessages = req.body.messages;

    const validRoles = new Set(["user", "assistant"]);

    const sanitized = (conversationMessages || [])
    .filter(m => validRoles.has(m.role) && m.content && m.content.trim().length > 0)
    .map(m => ({ role: m.role, content: m.content.trim() }));

    const messages = [
      {
        role: "system",
        content:
          "Take the perspective of the interviewer and review all the user's answers so far. Provide a summary of strengths, weaknesses, and improvement suggestions. Do not ask further questions. Limit your answers to 6 sentences.",
      },
      ...sanitized,
    ];
  
    try {
      if (!process.env.GROQ_API_KEY) {
        return res.status(500).json({ error: "GROQ_API_KEY is not set" });
      }
  
      const groq = new Groq({ apikey: process.env.GROQ_API_KEY });
  
      const chatCompletion = await groq.chat.completions.create({
        messages: messages,
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 200,
      });
  
      const summary = chatCompletion.choices[0].message.content;
  
      res.status(200).json({
        summary: summary,
      });
  
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: error.message });
    }
  }