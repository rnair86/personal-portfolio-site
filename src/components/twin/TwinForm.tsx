"use client";

import { useId, useState, type FormEvent, type Ref } from "react";
import { useTwin } from "./TwinProvider";

export function TwinForm({ inputRef }: { inputRef?: Ref<HTMLTextAreaElement> }) {
  const { loading, send } = useTwin();
  const [input, setInput] = useState("");
  const id = useId();

  const submit = () => {
    if (loading || !input.trim()) return;
    send(input);
    setInput("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex items-stretch gap-2">
      <label htmlFor={id} className="sr-only">
        Ask my Digital Twin a question
      </label>
      <textarea
        id={id}
        ref={inputRef}
        name="question"
        autoComplete="off"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.shiftKey) return;
          e.preventDefault();
          // keyCode 229 covers Safari, which reports the IME-confirming Enter late.
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          submit();
        }}
        rows={1}
        maxLength={2000}
        enterKeyHint="send"
        placeholder="Ask a question…"
        className="field-sizing-content max-h-32 min-h-12 min-w-0 flex-1 resize-none border border-ink bg-surface px-3.5 py-3 text-base leading-snug placeholder:text-ink-muted"
      />
      <button
        type="submit"
        disabled={loading}
        className="min-h-12 border border-accent bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep active:bg-accent-deep disabled:opacity-60"
      >
        Ask
      </button>
    </form>
  );
}
