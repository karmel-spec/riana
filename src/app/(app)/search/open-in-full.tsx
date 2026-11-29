"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setView } from "@/app/actions/view";

/** Switches to the Full view and opens the page a Brief-view search result lives on. */
export function OpenInFull({ href, label }: { href: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => { await setView("full"); router.push(href); router.refresh(); })}
      className="btn-secondary min-h-[48px] px-5">{pending ? "Opening…" : label}</button>
  );
}
