
const express = require("express");

const router = express.Router();

// Ollama Configuration
const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const OLLAMA_MODEL =
  process.env.OLLAMA_MODEL || "llama3.2:1b";

// JobConnect AI Chat Route
router.post("/", async (req, res) => {
  try {
    const { messages } = req.body || {};

    // Validate messages
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        message: "Please enter a message."
      });
    }

    // Prepare conversation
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

    // Send request to Ollama
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,

        messages: [
          {
            role: "system",
            content: `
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

Keep answers relevant to employment and careers.

Do not claim to have searched the live job database.
`
          },
          ...conversation
        ],

        stream: false,

        options: {
          temperature: 0.7,
          num_ctx: 2048
        }
      })
    });

    if (!response.ok) {
      throw new Error(
        `Ollama API Error: ${response.status}`
      );
    }

    const data = await response.json();

    return res.status(200).json({
      reply:
        data.message?.content ||
        "I couldn't generate a response. Please try again."
    });

  } catch (error) {
    console.error("JobConnect Ollama Error:", error);

    return res.status(503).json({
      message:
        "Unable to connect to Ollama. Please make sure Ollama is running."
    });
  }
});

module.exports = router;
