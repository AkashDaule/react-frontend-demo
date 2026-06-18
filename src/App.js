import { useState } from "react";

function App() {
  const [users, setUsers] = useState([
    { id: 1, name: "Rahul Sharma", email: "rahul@gmail.com" },
    { id: 2, name: "Priya Patel", email: "priya@gmail.com" },
  ]);
  const [form, setForm] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");

  const handleAdd = () => {
    if (!form.name || !form.email) return;
    setUsers([...users, { id: Date.now(), ...form }]);
    setMessage(`✅ "${form.name}" added successfully!`);
    setForm({ name: "", email: "" });
    setTimeout(() => setMessage(""), 3000);
  };

  const handleDelete = (id) => setUsers(users.filter((u) => u.id !== id));

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 600, margin: "40px auto", padding: 20 }}>
      <h1>🚀 User Management Demo</h1>
      <p style={{ color: "green", fontWeight: "bold" }}>
        ✅ Auto Deployed via Docker + GitHub Actions CI/CD → Render
      </p>

      <div style={{ background: "#f0f4ff", padding: 20, borderRadius: 8, marginBottom: 24 }}>
        <h2>Add User</h2>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={{ display: "block", marginBottom: 8, padding: 8, width: "100%", borderRadius: 4, border: "1px solid #ccc" }}
        />
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          style={{ display: "block", marginBottom: 12, padding: 8, width: "100%", borderRadius: 4, border: "1px solid #ccc" }}
        />
        <button
          onClick={handleAdd}
          style={{ background: "#4f46e5", color: "white", padding: "10px 24px", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: "bold" }}
        >
          + Add User
        </button>
        {message && <p style={{ color: "green", marginTop: 10 }}>{message}</p>}
      </div>

      <h2>Users List ({users.length})</h2>
      {users.map((u) => (
        <div
          key={u.id}
          style={{ background: "#fff", border: "1px solid #e2e8f0", padding: 14, marginBottom: 8, borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          <div>
            <strong>{u.name}</strong>
            <p style={{ margin: 0, color: "#666", fontSize: 14 }}>{u.email}</p>
          </div>
          <button
            onClick={() => handleDelete(u.id)}
            style={{ background: "#ef4444", color: "white", border: "none", padding: "6px 14px", borderRadius: 4, cursor: "pointer" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
