"use client";

import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";

const API = "http://localhost:4000";

type Task = {
  id: string;
  text: string;
  owner?: string | null;
  done: boolean;
};

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // initial fetch
    fetch(`${API}/tasks`)
      .then((r) => r.json())
      .then(setTasks)
      .catch(() => {});

    // connect socket
    socketRef.current = io(API, { transports: ["websocket"] });
    socketRef.current.on("tasks_updated", (newTasks: Task[]) => setTasks(newTasks));

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const toggle = async (t: Task) => {
    try {
      await fetch(`${API}/tasks/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !t.done }),
      });
    } catch (e) {
      alert("Update failed.");
    }
  };

  return (
    <main style={{ maxWidth: 800, margin: "24px auto", fontFamily: "sans-serif" }}>
      <h1>Team Tasks (Realtime)</h1>
      <p>Open this page in two tabs and toggle a task to demo live sync.</p>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {tasks.map((t) => (
          <li
            key={t.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: 10,
              borderBottom: "1px solid #eee",
            }}
          >
            <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
            <span style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
