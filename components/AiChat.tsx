import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus, RefreshCw, Send, Trash2 } from "lucide-react";
import Dialog from "./Dialog";
import "./communications.css";

type Message = { role: "user" | "model"; text: string };
const faqs = [
  {
    question: "What services do you offer?",
    answer:
      "We design and develop websites and mobile apps. We also offer UI/UX design, graphic design, maintenance and SEO strategy.",
  },
  {
    question: "How much does a project cost?",
    answer:
      "We quote each project based on its scope, features and timeline. Share your priorities with the team to get an estimate.",
  },
  {
    question: "How do I get started?",
    answer:
      "Use Contact Lychy to tell us who your project is for, what you’d like to build and any dates you have in mind.",
  },
];
const holdTime = 1000;

function ClearChat({ onClear }: { onClear: () => void }) {
  const [progress, setProgress] = useState(0);
  const hold = useRef<{
    source: number | string;
    start: number;
    frame: number;
  } | null>(null);
  const cancel = useCallback(() => {
    if (!hold.current) return;
    cancelAnimationFrame(hold.current.frame);
    hold.current = null;
    setProgress(0);
  }, []);
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      if (hold.current) cancelAnimationFrame(hold.current.frame);
    };
  }, [cancel]);

  function start(source: number | string) {
    if (hold.current) return;
    function tick() {
      const press = hold.current;
      if (!press) return;
      const fraction = Math.min(
        (performance.now() - press.start) / holdTime,
        1,
      );
      setProgress(fraction);
      if (fraction < 1) press.frame = requestAnimationFrame(tick);
    }
    hold.current = {
      source,
      start: performance.now(),
      frame: requestAnimationFrame(tick),
    };
  }
  // Commit on release inside the control. Moving away or releasing early cancels.
  function release(source: number | string) {
    if (hold.current?.source !== source) return;
    const ready = performance.now() - hold.current.start >= holdTime;
    cancel();
    if (ready) onClear();
  }

  return (
    <button
      className="clear-chat"
      aria-label="Hold to clear chat"
      aria-describedby="clear-chat-hint"
      onPointerDown={(event) => {
        if (event.isPrimary && event.button === 0) start(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (hold.current?.source !== event.pointerId) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          cancel();
      }}
      onPointerUp={(event) => release(event.pointerId)}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) start(event.key);
        }
      }}
      onKeyUp={(event) => release(event.key)}
      onBlur={cancel}
    >
      <span style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <Trash2 size={14} aria-hidden="true" />
      {progress === 1 ? "Release to clear" : "Hold to clear chat"}
      <span className="sr-only" id="clear-chat-hint">
        Hold for one second, then release. Use Space or Enter on a keyboard.
      </span>
    </button>
  );
}

// Only send recent complete turns. A long multilingual chat can exceed the byte limit.
function chatBody(messages: Message[]) {
  const recent = messages
    .slice(-11)
    .map(({ role, text }) => ({ role, text: text.slice(0, 1500) }));
  const encoder = new TextEncoder();
  let body = JSON.stringify({ messages: recent });
  while (recent.length > 1 && encoder.encode(body).length > 24000) {
    recent.splice(0, 2);
    body = JSON.stringify({ messages: recent });
  }
  return body;
}

export default function AiChat({
  open,
  onClose,
  onContact,
}: {
  open: boolean;
  onClose: () => void;
  onContact: () => void;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [retry, setRetry] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLInputElement>(null);
  const connected = available === true;
  useEffect(() => {
    if (!open || connected) return;
    setAvailable(null);
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 6500);
    let disposed = false;
    fetch("/api/chat", { signal: abort.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!disposed) setAvailable(response.ok && data.available === true);
      })
      .catch(() => {
        if (!disposed) setAvailable(false);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      disposed = true;
      clearTimeout(timeout);
      abort.abort();
    };
  }, [open, retry, connected]);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, pending, open]);
  async function send(value: string) {
    const text = value.trim();
    if (busy.current || !text || !available) return;
    busy.current = true;
    question.current?.focus();
    setPending(true);
    setError("");
    const next: Message[] = [...messages, { role: "user", text }];
    setInput("");
    setMessages(next);
    controller.current = new AbortController();
    const timer = setTimeout(() => controller.current?.abort(), 25000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: chatBody(next),
        signal: controller.current.signal,
      });
      const data = await response.json();
      if (response.status === 429) throw new Error("rate-limit");
      if (!response.ok || typeof data.text !== "string" || !data.text.trim())
        throw new Error("unavailable");
      setMessages([...next, { role: "model", text: data.text }]);
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message === "rate-limit"
          ? "Please wait a minute before sending another question."
          : "We couldn’t get a reply. Try sending again or talk to the team.",
      );
      setMessages(messages);
      setInput(text);
    } finally {
      clearTimeout(timer);
      busy.current = false;
      setPending(false);
    }
  }
  if (!open) return null;
  return (
    <Dialog title="Meet Lychy AI." onClose={onClose}>
      {available === null ? (
        <p className="chat-check" role="status">
          Checking assistant availability…
        </p>
      ) : !available ? (
        <div className="chat-unavailable">
          <p className="eyebrow">CURRENTLY UNAVAILABLE</p>
          <h3>Frequently asked questions</h3>
          <p>
            Our AI assistant is offline. Browse these answers or contact the
            team directly.
          </p>
          <div className="chat-faq">
            {faqs.map(({ question, answer }) => (
              <details key={question} name="chat-faq">
                <summary>
                  {question} <Plus size={16} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <button className="button primary" onClick={onContact}>
            Contact Lychy <ArrowUpRight size={18} />
          </button>
          <a href="mailto:hello@lychy.dev">hello@lychy.dev</a>
          <button
            className="text-button"
            onClick={() => setRetry((count) => count + 1)}
          >
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      ) : (
        <>
          <p className="dialog-description">
            Check AI answers with our team and keep sensitive details private.
          </p>
          <div
            ref={log}
            className="chat-log"
            role="log"
            aria-label="Conversation"
            tabIndex={0}
          >
            {!messages.length && (
              <p className="message model">
                <strong>Lychy AI</strong>
                Hi! Ask me about our services, projects, pricing, or how to get
                started.
              </p>
            )}
            {messages.map((message, index) => (
              <p key={index} className={`message ${message.role}`}>
                <strong>{message.role === "user" ? "You" : "Lychy AI"}</strong>
                {message.text}
              </p>
            ))}
            {pending && (
              <p className="chat-typing" role="status">
                <span className="sr-only">Lychy AI is typing…</span>
                <i />
                <i />
                <i />
              </p>
            )}
          </div>
          {!messages.length && !error && (
            <div className="chat-suggestions">
              {faqs.map(({ question: text }) => (
                <button
                  key={text}
                  disabled={!!input.trim()}
                  onClick={() => send(text)}
                >
                  {text}
                </button>
              ))}
            </div>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
          >
            <label className="sr-only" htmlFor="chat-message">
              Your question
            </label>
            <input
              id="chat-message"
              ref={question}
              readOnly={pending}
              autoComplete="off"
              maxLength={1500}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setError("");
              }}
              placeholder="Ask Lychy AI…"
              required
            />
            <button
              className="icon-button"
              aria-label="Send question"
              disabled={pending || !input.trim()}
            >
              <Send size={18} />
            </button>
          </form>
          <div className="chat-actions">
            <button className="text-button" onClick={onContact}>
              Talk to the team <ArrowUpRight size={16} />
            </button>
            {!!messages.length && !pending && (
              <ClearChat
                onClear={() => {
                  setMessages([]);
                  setInput("");
                  setError("");
                  question.current?.focus();
                }}
              />
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}
