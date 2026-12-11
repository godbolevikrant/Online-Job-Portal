
const express = require("express");
const OpenAI = require("openai");

const router = express.Router();

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing from backend .env");
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

router.post("/", async (req, res) => {
  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        message: "Please enter a message."
      });
    }

    const conversation = messages
      .filter(
        (item) =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
      )
      .slice(-10)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, 3000)
      }));

    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        message: "Invalid conversation."
      });
    }

    const response = await client.responses.create({
      model: "gpt-5.5",
      instructions: `
        You are JobConnect AI, a helpful assistant for an online job portal.
        Help with job searching, resumes, interview preparation,
        career guidance, applications and recruitment.
        Give clear and practical answers.
        Do not claim to have searched the live job database.
      `,
      input: conversation
    });

    res.json({
      reply: response.output_text || "I couldn't generate a response. Please try again."
    });

  } catch (error) {
    console.error("OpenAI API Error:", {
      message: error.message,
      status: error.status,
      code: error.code,
      request_id: error.request_id
    });

    res.status(error.status || 500).json({
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "AI assistant is temporarily unavailable."
    });
  }
});

module.exports = router;
