import { useEffect, useRef, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:8000" : "");

const SUGGESTIONS = [
  "What are the latest breakthroughs in AI agents this week?",
  "Fetch https://example.com and summarize what it says.",
  "Compare the current top open-source LLM frameworks.",
];

function renderWithLinks(text) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, idx) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={idx}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#c2593f] underline underline-offset-3 hover:text-[#a94931]"
      >
        {part}
      </a>
    ) : (
      part
    )
  );
}

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [serverOnline, setServerOnline] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_URL}/health`);
        setServerOnline(res.ok);
      } catch {
        setServerOnline(false);
      }
    };
    checkHealth();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendQuery = async (queryText) => {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: trimmed }),
      });

      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response || "I couldn't generate a response.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I couldn't reach the backend server on ${API_URL}. Make sure it's running.\n\nDetails: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendQuery(input);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] text-[#22201d]">
      <header className="sticky top-0 z-10 bg-[#faf8f5]/90 backdrop-blur-md border-b border-[#e6dfd5] px-5 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#f9ebe7] text-[#c2593f] grid place-items-center font-serif text-lg font-medium">
              R
            </div>
            <div>
              <h1 className="font-serif text-xl font-medium leading-tight">
                Deep Research Agent
              </h1>
              <p className="text-xs text-[#6e685f]">
                Thoughtful web search &amp; page reading
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs text-[#6e685f] bg-white border border-[#e6dfd5] px-3 py-1.5 rounded-full">
              <span
                className={`w-2 h-2 rounded-full ${
                  serverOnline === true
                    ? "bg-[#3d8b5e]"
                    : serverOnline === false
                    ? "bg-[#c2593f]"
                    : "bg-[#b8b0a4]"
                }`}
              />
              <span>
                {serverOnline === true
                  ? "Agent ready"
                  : serverOnline === false
                  ? "Server offline"
                  : "Checking…"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 pt-7 pb-36 flex flex-col gap-5">
        {messages.length === 0 && (
          <section className="bg-white border border-[#e6dfd5] rounded-2xl p-7 shadow-[0_8px_30px_rgba(34,32,29,0.05)]">
            <h2 className="font-serif text-3xl font-normal leading-snug mb-2.5">
              What would you like to explore today?
            </h2>
            <p className="text-sm text-[#6e685f] max-w-xl mb-5">
              Ask a question about current events, request a deep dive on a
              topic, or paste a URL to read and summarize its contents.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuery(prompt)}
                  className="bg-[#f3efe9] hover:bg-[#f9ebe7] hover:text-[#a94931] border border-transparent hover:border-[#c2593f]/25 text-sm px-4 py-2 rounded-full transition cursor-pointer text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-col gap-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col gap-1.5 ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <span className="text-xs text-[#6e685f] px-1.5">
                {msg.role === "user" ? "You" : "Research Agent"}
              </span>
              <div
                className={`max-w-[88%] px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === "user"
                    ? "bg-[#2c2825] text-[#faf8f5] rounded-br-md"
                    : "bg-white border border-[#e6dfd5] shadow-[0_8px_30px_rgba(34,32,29,0.05)] rounded-bl-md"
                }`}
              >
                {renderWithLinks(msg.content)}
              </div>
            </div>
          ))}

          {loading && (
            <div className="inline-flex items-center gap-3 text-sm text-[#6e685f] bg-white border border-[#e6dfd5] rounded-2xl px-4 py-3 w-fit">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c2593f] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#c2593f] animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#c2593f] animate-bounce [animation-delay:0.3s]" />
              </div>
              <span>Searching &amp; reading sources…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-[#faf8f5] via-[#faf8f5]/90 to-transparent px-5 pt-4 pb-6">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto bg-white border border-[#e6dfd5] rounded-2xl shadow-[0_12px_34px_rgba(34,32,29,0.08)] p-2.5 pl-4 flex items-end gap-2.5"
        >
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a research question or paste a URL…"
            className="flex-1 resize-none border-none outline-none bg-transparent text-[15px] leading-relaxed text-[#22201d] placeholder:text-[#9a9287] max-h-40 py-1.5"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-[#c2593f] hover:bg-[#a94931] disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
          >
            Research
          </button>
        </form>
      </div>
    </div>
  );
}
