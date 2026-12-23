"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Message = { role: "user" | "assistant"; content: string };

type Twin = {
  messages: Message[];
  loading: boolean;
  error: string | null;
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  send: (text: string) => void;
  reset: () => void;
};

const TwinContext = createContext<Twin | null>(null);

export function useTwin() {
  const twin = useContext(TwinContext);
  if (!twin) throw new Error("useTwin requires TwinProvider");
  return twin;
}

export function TwinProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || loading) return;

      const history: Message[] = [...messages, { role: "user", content }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setError(null);
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error ?? "Something went wrong.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setMessages([...history, { role: "assistant", content: reply }]);
        }

        if (!reply.trim()) throw new Error("No response received. Please try again.");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setMessages(history);
        setError((err as Error).message);
      } finally {
        // A reset may have started a newer request; only the current one clears the flag.
        if (abortRef.current === controller) {
          abortRef.current = null;
          setLoading(false);
        }
      }
    },
    [loading, messages],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setError(null);
    setLoading(false);
  }, []);

  return (
    <TwinContext
      value={{ messages, loading, error, dialogOpen, setDialogOpen, send, reset }}
    >
      {children}
    </TwinContext>
  );
}
