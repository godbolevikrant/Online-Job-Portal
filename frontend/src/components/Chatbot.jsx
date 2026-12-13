
import { useState } from "react";
import { api } from "../api.js";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm JobConnect AI. How can I help you today?"
    }
  ]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: text }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const data = await api("/chat", {
        method: "POST",
        body: { messages: updatedMessages }
      });

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply || "No response received from AI."
        }
      ]);
    } catch (error) {
      console.error("Chatbot Error:", error);

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: error.message || "Sorry, something went wrong."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating Chat Button */}
      <button
        type="button"
        className="btn btn-primary rounded-circle shadow position-fixed bottom-0 end-0 m-4"
        style={{
          width: "60px",
          height: "60px",
          zIndex: 1050
        }}
        onClick={() => setOpen(!open)}
        aria-label="Open AI chatbot"
      >
        <i className={`bi ${open ? "bi-x-lg" : "bi-robot"} fs-4`}></i>
      </button>

      {/* Chat Window */}
      {open && (
        <div
          className="card shadow-lg border-0 position-fixed bottom-0 end-0 m-3 mb-5"
          style={{
            width: "360px",
            maxWidth: "calc(100vw - 2rem)",
            height: "480px",
            maxHeight: "70vh",
            zIndex: 1049
          }}
        >
          {/* Header */}
          <div className="card-header bg-primary text-white d-flex align-items-center justify-content-between p-3">
            <div>
              <h6 className="mb-0 fw-bold">
                <i className="bi bi-robot me-2"></i>
                JobConnect AI
              </h6>
              <small>Here to help you</small>
            </div>

            <button
              type="button"
              className="btn btn-sm text-white"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {/* Messages */}
          <div
            className="card-body overflow-auto bg-light"
            style={{ minHeight: 0 }}
          >
            {messages.map((item, index) => (
              <div
                key={index}
                className={`d-flex mb-3 ${
                  item.role === "user"
                    ? "justify-content-end"
                    : "justify-content-start"
                }`}
              >
                <div
                  className={`rounded-3 px-3 py-2 ${
                    item.role === "user"
                      ? "bg-primary text-white"
                      : "bg-white border text-dark"
                  }`}
                  style={{
                    maxWidth: "85%",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere"
                  }}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-secondary small">
                <span className="spinner-border spinner-border-sm me-2"></span>
                JobConnect AI is typing...
              </div>
            )}
          </div>

          {/* Input */}
          <div className="card-footer bg-white p-3">
            <form onSubmit={sendMessage} className="d-flex gap-2">
              <input
                type="text"
                className="form-control rounded-pill"
                placeholder="Ask anything..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={loading}
              />

              <button
                type="submit"
                className="btn btn-primary rounded-circle"
                disabled={loading || !message.trim()}
                aria-label="Send message"
              >
                {loading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  <i className="bi bi-send-fill"></i>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
