"use client";

import { useState } from "react";

export default function CopyEmail({ email }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="copy"
      aria-label={done ? "Email address copied" : "Copy email address"}
      onClick={() =>
        navigator.clipboard?.writeText(email).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        })
      }
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}
