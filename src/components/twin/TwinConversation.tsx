"use client";

import { useRef } from "react";
import { useTwin } from "./TwinProvider";

export const TWIN_GREETING = "Ask me about my cloud, payments and backend work.";

const suggestions = [
  "What's your cloud and AWS experience?",
  "Tell me about your payments work.",
  "What kind of role are you looking for?",
];

function renderInline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part.replace(/^- /gm, "• ");
  });
}

/**
 * Greeting, suggested questions, and the message log. Only one mounted copy may
 * be `live`, or screen readers announce every reply twice.
 */
export function TwinConversation({ live = true }: { live?: boolean }) {
  const { messages, loading, error, send } = useTwin();
  const logRef = useRef<HTMLDivElement>(null);

  // The clicked suggestion unmounts, so hand focus to the log before it does.
  const ask = (question: string) => {
    logRef.current?.focus({ preventScroll: true });
    send(question);
  };

  return (
    <>
      {messages.length === 0 && (
        <>
          <p className="pb-3 leading-relaxed">{TWIN_GREETING}</p>
          <ol className="border-t border-line">
            {suggestions.map((s, i) => (
              <li key={s} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => ask(s)}
                  className="flex min-h-11 w-full items-baseline gap-4 py-3 text-left text-sm transition-colors hover:text-accent active:text-accent-deep"
                >
                  <span aria-hidden className="text-xs font-semibold text-accent">
                    0{i + 1}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
        </>
      )}

      <div ref={logRef} tabIndex={-1} role={live ? "log" : undefined} aria-busy={loading} className="space-y-4">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap break-words bg-ink px-4 py-2.5 text-sm leading-relaxed text-white">
                {m.content}
              </p>
            </div>
          ) : (
            <div
              key={i}
              className="whitespace-pre-wrap break-words border-l-2 border-accent pl-4 text-sm leading-relaxed"
            >
              {m.content ? (
                renderInline(m.content)
              ) : (
                <span role="img" aria-label="Thinking" className="inline-flex gap-1 py-1">
                  <span className="h-1.5 w-1.5 bg-accent motion-safe:animate-pulse" />
                  <span className="h-1.5 w-1.5 bg-accent motion-safe:animate-pulse [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 bg-accent motion-safe:animate-pulse [animation-delay:300ms]" />
                </span>
              )}
            </div>
          ),
        )}
      </div>

      {error && (
        <p role={live ? "alert" : undefined} className="mt-4 border border-ink px-3.5 py-2.5 text-sm">
          <strong className="font-semibold text-accent">Couldn&apos;t answer. </strong>
          {error}
        </p>
      )}
    </>
  );
}
