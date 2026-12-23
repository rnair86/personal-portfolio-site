"use client";

import { useEffect, useRef, useState } from "react";
import { TwinConversation } from "./twin/TwinConversation";
import { TwinForm } from "./twin/TwinForm";
import { useTwin } from "./twin/TwinProvider";

/** Floating chat, offered once the hero panel has scrolled out of view. */
export function DigitalTwin() {
  const {
    messages,
    loading,
    reset,
    dialogOpen: open,
    setDialogOpen: setOpen,
  } = useTwin();
  const [heroVisible, setHeroVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const hero = document.getElementById("hero-twin");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) =>
      setHeroVisible(entry.isIntersecting),
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Runs after the closed state renders, when the target is focusable again.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (wasOpen.current) {
      const target = heroVisible
        ? document.querySelector<HTMLElement>("#hero-twin textarea")
        : toggleRef.current;
      target?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open, heroVisible]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [open, messages, loading]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`btn btn-solid fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-[60] md:right-8 ${
          open ? "max-sm:hidden" : heroVisible ? "hidden" : ""
        }`}
      >
        {open ? "Close chat" : "Ask my Digital Twin"}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Digital Twin chat"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          className="animate-rise fixed inset-x-0 bottom-0 z-[70] flex h-[85dvh] flex-col border-2 border-ink bg-surface pb-[env(safe-area-inset-bottom,0px)] sm:inset-x-auto sm:right-4 sm:bottom-20 sm:h-[600px] sm:max-h-[calc(100dvh-7rem)] sm:w-[400px] md:right-8"
        >
          <header className="flex items-center justify-between bg-accent px-4 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.08em]">
              Ask my Digital Twin
            </p>
            <div className="flex">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    inputRef.current?.focus();
                  }}
                  className="min-h-12 px-3 text-sm underline-offset-4 hover:underline">
                  Reset
                </button>
              )}
              <button type="button" onClick={close} className="min-h-12 px-3 text-sm underline-offset-4 hover:underline">
                Close
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4">
            <TwinConversation />
          </div>

          <div className="border-t border-line p-3">
            <TwinForm inputRef={inputRef} />
          </div>
        </section>
      )}
    </>
  );
}
