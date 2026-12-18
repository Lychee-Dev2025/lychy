import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Mail, RotateCcw } from "lucide-react";
import Dialog from "./Dialog";
import { serviceNames } from "./Services";
import "./communications.css";

const key =
  import.meta.env.VITE_WEB3FORMS_KEY?.trim() ||
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
const serviceLabels: Record<string, string> = {
  "App Development": "Mobile App Development",
  Maintenance: "Maintenance & Support",
};

export default function LychyContactFormModal({
  subject,
  onClose,
}: {
  subject: string;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error" | "draft" | "another"
  >("idle");
  const busy = useRef(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const sending = status === "sending";
  useEffect(() => {
    if (status === "success") confirmation.current?.focus();
    if (status === "error") retry.current?.focus();
    if (status === "another") nameField.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.has("botcheck")) return;
    const name = String(data.get("name")).trim();
    const message = String(data.get("message")).trim();
    const topic = String(data.get("subject"));
    data.set("subject", serviceLabels[topic] || topic);
    data.set("name", name);
    data.set("message", message);
    if (name.length < 2 || message.length < 10) {
      const field = form.elements.namedItem(
        name.length < 2 ? "name" : "message",
      );
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement
      ) {
        field.setCustomValidity(
          name.length < 2
            ? "Please enter at least two characters for your name."
            : "Please share at least ten characters about your project.",
        );
        field.reportValidity();
      }
      return;
    }
    if (!key) {
      const body = `${message}\r\n\r\n${name}\r\n${data.get("email")}`;
      window.location.href = `mailto:hello@lychy.dev?subject=${encodeURIComponent(String(data.get("subject")))}&body=${encodeURIComponent(body)}`;
      setStatus("draft");
      return;
    }
    busy.current = true;
    setStatus("sending");
    data.set("access_key", key);
    data.set("from_name", "Lychy Website");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      setStatus(response.ok && result.success === true ? "success" : "error");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }
  return (
    <Dialog title="Let’s build something great." onClose={onClose}>
      {status === "success" ? (
        <div className="form-success" role="status">
          <CheckCircle2 aria-hidden="true" size={48} />
          <h3 ref={confirmation} tabIndex={-1}>
            Message sent.
          </h3>
          <p>
            Thanks for sharing your idea. We’ll get back to you within 24 hours.
          </p>
          <button className="button primary" onClick={onClose}>
            Back to exploring <ArrowUpRight size={18} />
          </button>
          <button className="text-button" onClick={() => setStatus("another")}>
            Send another message <RotateCcw size={16} />
          </button>
        </div>
      ) : (
        <>
          {key ? (
            <p className="dialog-description">
              Tell us what you have in mind. We’ll reply within 24 hours.
            </p>
          ) : (
            <p className="dialog-description">
              Send via your email app or write to{" "}
              <a href="mailto:hello@lychy.dev">hello@lychy.dev</a>.
            </p>
          )}
          <form
            className="contact-form"
            onSubmit={submit}
            onInput={(event) => {
              const field = event.target;
              if (
                field instanceof HTMLInputElement ||
                field instanceof HTMLTextAreaElement
              )
                field.setCustomValidity("");
              if (status === "draft" || status === "error") setStatus("idle");
            }}
            aria-busy={sending}
          >
            <input
              type="checkbox"
              name="botcheck"
              className="honeypot"
              tabIndex={-1}
              aria-hidden="true"
              autoComplete="off"
            />
            <div className="form-row">
              <label>
                Your name
                <input
                  name="name"
                  ref={nameField}
                  readOnly={sending}
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Alex Taylor"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  readOnly={sending}
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="alex@company.com"
                />
              </label>
            </div>
            <label>
              What can we help with?
              <select name="subject" defaultValue={subject} disabled={sending}>
                <option>General Inquiry</option>
                {serviceNames.map((name) => (
                  <option key={name} value={name}>
                    {serviceLabels[name] || name}
                  </option>
                ))}
                <option>Other</option>
              </select>
            </label>
            <label>
              A little about your project
              <textarea
                name="message"
                readOnly={sending}
                required
                minLength={10}
                maxLength={5000}
                rows={3}
                placeholder="The idea, the challenge, and what you’d like to achieve…"
              />
            </label>
            {status === "error" && (
              <p className="error" role="alert">
                We couldn’t send your message. Check your details and try again,
                or email <a href="mailto:hello@lychy.dev">hello@lychy.dev</a>.
              </p>
            )}
            {status === "draft" && (
              <p className="form-notice" role="status">
                Send the draft from your email app. If it didn’t open, copy your
                message to hello@lychy.dev.
              </p>
            )}
            <button
              ref={retry}
              className="button primary inquiry-submit"
              disabled={sending}
              type="submit"
            >
              {sending ? (
                <>
                  Sending your inquiry…
                  <span className="send-progress" aria-hidden="true" />
                </>
              ) : key ? (
                <>
                  Send inquiry <ArrowUpRight size={18} />
                </>
              ) : (
                <>
                  Open email draft <Mail size={18} />
                </>
              )}
            </button>
            <p className="sr-only" role="status">
              {sending && "Sending your inquiry…"}
            </p>
          </form>
          {key && (
            <>
              <p className="form-footnote">
                Web3Forms delivers your details so we can respond to your
                inquiry.
              </p>
              <a className="contact-email" href="mailto:hello@lychy.dev">
                Prefer email? hello@lychy.dev <ArrowUpRight size={16} />
              </a>
            </>
          )}
        </>
      )}
    </Dialog>
  );
}
