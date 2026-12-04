"use client";

import { useState } from "react";
import styles from "./postcard.module.css";

const prompts = [
  "Describe a sound you would miss if you left this place.",
  "Send a postcard from a room that no longer exists.",
  "Write about something small that went right today.",
  "Describe the sky to someone who has never been here.",
  "Tell a stranger where to go when they need a quiet hour.",
];

export function Postcard() {
  const [prompt, setPrompt] = useState(0);
  const [recipient, setRecipient] = useState("");
  const [note, setNote] = useState("");

  function download() {
    const greeting = recipient.trim() ? `Dear ${recipient.trim()},\n\n` : "";
    const text = `# A postcard\n\n${greeting}${note.trim()}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "postcard.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className={styles.card} aria-label="Postcard editor">
      <div className={styles.prompt}>
        <p aria-live="polite">{prompts[prompt]}</p>
        <button
          className="button secondary"
          type="button"
          onClick={() => setPrompt((current) => (current + 1) % prompts.length)}
        >
          Next prompt
        </button>
      </div>
      <label className={styles.field}>
        To <span>(optional)</span>
        <input value={recipient} maxLength={80} onChange={(event) => setRecipient(event.target.value)} />
      </label>
      <label className={styles.field}>
        Your note
        <textarea value={note} maxLength={1200} rows={6} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className={styles.actions}>
        <button className="button" type="button" disabled={!note.trim()} onClick={download}>
          Download Markdown
        </button>
        <p>Download before leaving this page to keep your note.</p>
      </div>
    </section>
  );
}
