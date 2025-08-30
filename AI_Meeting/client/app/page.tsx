// "use client";

// import { useRouter } from "next/navigation";
// import { useState } from "react";

// export default function LoginPage() {
//   const [email, setEmail] = useState("");
//   const router = useRouter();

//   const onLogin = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!email) return;
//     localStorage.setItem("demoUser", email);
//     router.push("/notes");
//   };

//   return (
//     <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
//       <h1>AI Meeting Assistant — Login (Demo)</h1>
//       <form onSubmit={onLogin} style={{ display: "grid", gap: 12 }}>
//         <input
//           type="email"
//           placeholder="you@company.com"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           style={{ padding: 10, fontSize: 16 }}
//           required
//         />
//         <button type="submit" style={{ padding: 10, fontSize: 16 }}>
//           Continue
//         </button>
//       </form>
//     </main>
//   );
// }



//first for user inpur box
// "use client";
// import { useState } from "react";

// export default function Home() {
//   const [transcript, setTranscript] = useState("");
//   const [summary, setSummary] = useState("");
//   const [tasks, setTasks] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     if (!transcript.trim()) return alert("Please enter a transcript");

//     setLoading(true);
//     try {
//       const res = await fetch("http://localhost:4000/analyze", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ transcript }),
//       });

//       const data = await res.json();
//       setSummary(data.summary);
//       setTasks(data.tasks || []);
//     } catch (error) {
//       console.error("Error:", error);
//       alert("Something went wrong. Check backend logs.");
//     }
//     setLoading(false);
//   };

//   return (
//     <div style={{ padding: "2rem", fontFamily: "Arial" }}>
//       <h1>AI Meeting Notes Generator</h1>

//       <textarea
//         rows={6}
//         cols={60}
//         placeholder="Paste meeting transcript here..."
//         value={transcript}
//         onChange={(e) => setTranscript(e.target.value)}
//         style={{ display: "block", marginBottom: "1rem" }}
//       />

//       <button onClick={handleSubmit} disabled={loading}>
//         {loading ? "Analyzing..." : "Generate Summary & Tasks"}
//       </button>

//       {summary && (
//         <div style={{ marginTop: "2rem" }}>
//           <h2>Summary</h2>
//           <p>{summary}</p>
//         </div>
//       )}

//       {tasks.length > 0 && (
//         <div style={{ marginTop: "2rem" }}>
//           <h2>Actionable Tasks</h2>
//           <ul>
//             {tasks.map((task, i) => (
//               <li key={i}>{task}</li>
//             ))}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// }



"use client";
import { useState } from "react";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });

      const data = await res.json();
      setSummary(data.summary);
      setTasks(data.tasks);
    } catch (err) {
      console.error(err);
      alert("Error analyzing transcript");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">AI Meeting Notes & Task Manager</h1>

      <textarea
        className="border p-2 w-full mb-4"
        rows={6}
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Paste or type your transcript here..."
      />

      <button
        onClick={handleSubmit}
        className="bg-blue-600 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>

      {summary && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Summary</h2>
          <p className="mt-2">{summary}</p>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Tasks</h2>
          <ul className="list-disc pl-6 mt-2">
            {tasks.map((task, i) => (
              <li key={task.id || i}>{task.text}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
