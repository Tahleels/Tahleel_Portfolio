"use client";

// Posts to /api/contact. The "website" field is a honeypot: off-screen, so people never
// see it, but bots fill it in.

import { useState } from "react";

export default function ContactForm({ resume }) {
  const [state, setState] = useState({ busy: false, msg: "", ok: false });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    setState({ busy: true, msg: "Sending…", ok: false });
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not send your message. Please email me directly.");
      form.reset();
      setState({ busy: false, msg: "Thanks, your message is on its way. I'll reply soon.", ok: true });
    } catch (err) {
      setState({ busy: false, msg: err.message, ok: false });
    }
  }

  return (
    <form className="cf" onSubmit={onSubmit} noValidate>
      <div className="cf-two">
        <label className="cf-field">
          <span className="label">Name</span>
          <input name="name" required maxLength={120} autoComplete="name" placeholder="Your name" />
        </label>
        <label className="cf-field">
          <span className="label">Email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@company.com" />
        </label>
      </div>
      <label className="cf-field">
        <span className="label">Message</span>
        <textarea name="message" rows={4} required minLength={5} maxLength={4000} placeholder="What are we building?" />
      </label>
      <div className="cf-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="cf-actions">
        <button type="submit" className="btn btn--ink" disabled={state.busy}>
          {state.busy ? "Sending…" : "Send message"}
        </button>
        <a className="btn btn--line" href={resume} download>
          Download resume
        </a>
      </div>
      <p className={`cf-status ${state.ok ? "is-ok" : ""}`} role="status" aria-live="polite">
        {state.msg}
      </p>
    </form>
  );
}
