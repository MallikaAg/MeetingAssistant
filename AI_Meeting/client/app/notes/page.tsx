"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API = "http://localhost:4000";

const SAMPLE_TRANSCRIPT = `Team, we need to finalize the dashboard design by Friday.
John will integrate the backend API. Sara will refine the task cards.
We also need to confirm the Hugging Face summarization model and set the auth flow.
QA must prepare test cases by Thursday. Deployment plan to be shared on Friday morning.`;

type Task = {
  id: string;
  text: string;
  owner?: string | null;
  done: boolean;
};

export default function NotesPage() {
  const [transcript, setTranscript] = useState<string>(SAMPLE_TRANSCRIPT);
  const [summary, setSummary] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSummarize = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await r.json();
      setSummary(data.summary || "");
      setTasks(data.tasks || []);
    } catch (e) {
      alert("Summarization failed. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const pushToDashboard = async () => {
    try {
      await fetch(`${API}/tasks/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks }),
      });
      router.push("/dashboard");
    } catch (e) {
      alert("Failed to send tasks to dashboard.");
    }
  };

  return (
    <main style={{ maxWidth: 900, margin: "24px auto", fontFamily: "sans-serif", display: "grid", gap: 16 }}>
      <h1>Meeting Notes (Demo)</h1>
      <label>Transcript</label>
      <textarea
        rows={8}
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        style={{ width: "100%", padding: 10, fontSize: 14 }}
      />
      <button onClick={onSummarize} disabled={loading} style={{ padding: 10, fontSize: 16 }}>
        {loading ? "Summarizing…" : "Summarize & Generate Tasks"}
      </button>

      {summary && (
        <>
          <h2>AI Summary</h2>
          <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>{summary}</div>
        </>
      )}

      {tasks.length > 0 && (
        <>
          <h2>Proposed Action Items</h2>
          <ul>
            {tasks.map((t) => (
              <li key={t.id}>• {t.text}</li>
            ))}
          </ul>
          <button onClick={pushToDashboard} style={{ padding: 10, fontSize: 16 }}>
            Send to Dashboard
          </button>
        </>
      )}
    </main>
  );
}
