"use client";

import { useRef } from "react";
import { TwinConversation } from "./TwinConversation";
import { TwinForm } from "./TwinForm";
import { useTwin } from "./TwinProvider";

export function HeroTwin() {
  const { messages, reset, dialogOpen } = useTwin();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  return (
    <section
      aria-labelledby="hero-twin-title"
      className="border-2 border-ink bg-surface"
    >
      <header className="flex min-h-14 items-center justify-between gap-4 bg-accent px-4 text-white sm:px-8">
        <h2
          id="hero-twin-title"
          className="text-sm font-semibold uppercase tracking-[0.08em]"
        >
          Ask my Digital Twin
        </h2>
        {messages.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              reset();
              inputRef.current?.focus({ preventScroll: true });
            }}
            className="min-h-11 text-sm underline-offset-4 hover:underline"
          >
            Reset
          </button>
        ) : (
          <span aria-hidden className="h-2 w-2 bg-white" />
        )}
      </header>
      <div className="space-y-5 p-4 sm:p-8">
        <div>
          <TwinConversation live={!dialogOpen} />
        </div>
        <TwinForm inputRef={inputRef} />
      </div>
    </section>
  );
}
