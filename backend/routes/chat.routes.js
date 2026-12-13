
const express = require("express");
const OpenAI = require("openai");

const router = express.Router();

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing from backend .env");
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  maxRetries: 0,
  timeout: 30000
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
          item &&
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
      model: process.env.OPENAI_MODEL || "gpt-5.5",

      instructions: `
        You are JobConnect AI, a helpful assistant for an online job portal.

        Help users with:

        1. Job searching
        2. Resume writing
        3. Interview preparation
        4. Career guidance
        5. Job applications
        6. Recruitment
        7. Professional development

        Give clear, practical and professional answers.

        Use simple language.

        Do not claim to have searched the live job database.
      `,

      input: conversation
    });

    return res.status(200).json({
      reply:
        response.output_text ||
        "I couldn't generate a response. Please try again."
    });

  } catch (error) {
    console.error("JobConnect AI Error:", {
      message: error.message,
      status: error.status,
      code: error.code,
      request_id: error.request_id
    });

    if (res.headersSent) return;

    if (error.status === 429) {
      return res.status(429).json({
        message: "AI usage limit reached or service is busy. Please try again later."
      });
    }

    if (error.status === 401 || error.status === 403) {
      return res.status(502).json({
        message: "OpenAI authentication or permission error. Check your API configuration."
      });
    }

    if (error.status >= 500) {
      return res.status(503).json({
        message: "AI service is temporarily unavailable. Please try again."
      });
    }

    return res.status(500).json({
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong. Please try again."
    });
  }
});

module.exports = router;
