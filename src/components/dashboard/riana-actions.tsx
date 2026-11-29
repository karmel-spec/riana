"use client";

import { Mail, Question, Sparkle } from "@/components/icons";

/** Fired on window with "question" or "teach"; the Ask Riana chat switches to that mode and focuses its box. */
export const ASK_RIANA_EVENT = "ask-riana:pick";

/**
 * The three big buttons at the top of Riana's page in the Brief view: ask, tell, or email.
 * Ask and Tell jump to the chat below; Email opens a new email to her address from Contacts.
 */
export function RianaActions({ email }: { email: string | null }) {
  const pick = (mode: "question" | "teach") => window.dispatchEvent(new CustomEvent(ASK_RIANA_EVENT, { detail: mode }));
  const btn = "flex min-h-[72px] items-center justify-center gap-3 rounded-2xl px-6 text-[1.25rem] font-semibold no-underline";
  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-3">
      <button type="button" onClick={() => pick("question")} className={`${btn} bg-evergreen text-paper hover:bg-evergreen-deep`}><Question size={28} /> Ask a question</button>
      <button type="button" onClick={() => pick("teach")} className={`${btn} bg-evergreen text-paper hover:bg-evergreen-deep`}><Sparkle size={28} /> Tell Riana something new</button>
      {email
        ? <a href={`mailto:${email}`} className={`${btn} border-2 border-evergreen bg-paper text-evergreen hover:bg-evergreen-tint`}><Mail size={28} /> Email Riana</a>
        : <span className={`${btn} border-2 border-dashed border-rule text-ink-soft`}>Email address not saved</span>}
    </div>
  );
}
