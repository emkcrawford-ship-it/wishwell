"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const PROMPTS = [
  "It's raining, what should we do?",
  "We are running two hours late, rebuild today.",
  "My toddler needs a nap, simplify the afternoon.",
  "We are over budget, where can we cut back?",
];

export default function AssistantPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I know your saved trip details. Ask me about last-minute changes, rain plans, or how to adjust your day, and I'll never pretend to know live park conditions I don't actually have.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    if (!text.trim()) return;
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, tripContext: { ...answers, tripId: params.id } }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong reaching the assistant. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Trip assistant</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Ask about anything that changes</h1>

        <Card className="mt-6 flex h-[28rem] flex-col p-0">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === "user" ? "bg-navy text-cream" : "bg-cream-dark text-navy/80"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-navy/40">Thinking…</p>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-navy/10 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="What's changed?"
              className="flex-1 rounded-full border-2 border-navy/15 px-4 py-2 text-sm focus:border-navy focus:outline-none"
            />
            <Button size="sm" type="submit" disabled={loading}>
              Send
            </Button>
          </form>
        </Card>

        <div className="mt-4 flex flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="rounded-full border border-navy/15 px-3 py-1.5 text-xs text-navy/70 hover:border-navy/40"
            >
              {p}
            </button>
          ))}
        </div>
      </main>
  );
}
