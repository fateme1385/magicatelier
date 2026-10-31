import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send, Check, ChevronUp } from "lucide-react";
import { useAtelier } from "@/lib/atelier/store";
import { interpret, applyActions, SUGGESTIONS, type Proposal } from "@/lib/atelier/ai";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; text: string; proposal?: Proposal; status?: "pending" | "applied" | "cancelled" };

export function AICompanion({ seed, onSeedUsed }: { seed: string | null; onSeedUsed: () => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: "Hi! I'm your atelier companion. Tell me what to change — e.g. “make the skirt coral”." }]);
  const end = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);
  useEffect(() => { if (seed) { setOpen(true); setInput(seed); onSeedUsed(); setTimeout(() => inputRef.current?.focus(), 50); } }, [seed, onSeedUsed]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const { selected, design } = useAtelier.getState();
    const proposal = interpret(text, { selected, design });
    setMsgs((m) => [...m, { role: "user", text }, { role: "assistant", text: proposal.reply, proposal: proposal.actions.length ? proposal : undefined, status: proposal.actions.length ? "pending" : undefined }]);
    setInput(""); setOpen(true);
  };
  const resolve = (i: number, apply: boolean) => {
    const msg = msgs[i];
    if (apply && msg.proposal) useAtelier.getState().commit((d) => applyActions(d, msg.proposal!.actions));
    setMsgs((m) => m.map((x, j) => (j === i ? { ...x, status: apply ? "applied" : "cancelled" } : x)));
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
      <div className={cn("pointer-events-auto glass w-full max-w-lg overflow-hidden rounded-3xl transition-all", open ? "shadow-float" : "")}>
        {open && (
          <div className="border-b">
            <div className="flex items-center justify-between px-4 py-2.5">
              <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-coral" /> Design companion
                <span className="rounded-full bg-butter px-2 py-0.5 text-[10px] font-bold uppercase">Local demo · not a real AI</span></p>
              <button onClick={() => setOpen(false)} aria-label="Close companion" className="rounded-full p-1 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto px-4 pb-3" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={cn("max-w-[85%] rounded-2xl px-3 py-2 text-sm", m.role === "user" ? "ml-auto bg-coral text-primary-foreground" : "bg-card")}>
                  {m.text}
                  {m.proposal && (
                    <div className="mt-2 space-y-1.5">
                      <ul className="space-y-1">{m.proposal.actions.map((a, k) => (
                        <li key={k} className="flex items-center gap-2 rounded-lg bg-muted px-2 py-1 text-xs capitalize">
                          {a.type === "setColor" && <span className="h-3.5 w-3.5 rounded-full border" style={{ background: a.color }} />}{a.label}</li>))}</ul>
                      {m.status === "pending" ? (
                        <div className="flex gap-2 pt-1">
                          <button onClick={() => resolve(i, true)} className="btn-coral flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"><Check className="h-3 w-3" /> Apply</button>
                          <button onClick={() => resolve(i, false)} className="rounded-full border px-3 py-1 text-xs">Cancel</button>
                        </div>
                      ) : <p className="text-[11px] text-muted-foreground">{m.status === "applied" ? "Applied ✓ (undo anytime)" : "Cancelled"}</p>}
                    </div>
                  )}
                </div>
              ))}
              <div ref={end} />
            </div>
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-3">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border bg-card px-3 py-1 text-xs hover:border-coral">{s}</button>)}
            </div>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 p-2">
          <button type="button" onClick={() => setOpen(!open)} aria-label={open ? "Collapse companion" : "Expand companion"} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral text-primary-foreground">
            {open ? <ChevronUp className="h-4 w-4 rotate-180" /> : <Sparkles className="h-4 w-4" />}
          </button>
          <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Ask the design companion" placeholder="Ask the companion… “Make the skirt coral”" className="h-9 flex-1 bg-transparent px-1 text-sm outline-none" />
          <button type="submit" aria-label="Send" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted"><Send className="h-4 w-4" /></button>
        </form>
      </div>
    </div>
  );
}
