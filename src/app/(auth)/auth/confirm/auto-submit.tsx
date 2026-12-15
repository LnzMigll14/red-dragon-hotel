"use client";

import { useEffect, useRef } from "react";

// Sends the form it sits in as soon as the page opens
export function AutoSubmit() {
  const input = useRef<HTMLInputElement>(null);
  const sent = useRef(false); // React runs effects twice in development, and the token only works once

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    input.current?.form?.requestSubmit();
  }, []);

  return <input ref={input} type="hidden" />;
}
