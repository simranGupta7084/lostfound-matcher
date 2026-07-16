import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getItems, createItem } from "./api.js";

export default function ItemFeed() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    type: "LOST",
    title: "",
    description: "",
    category: "",
    userId: 1, // hardcode a seeded user for now
  });
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getItems();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    await createItem(form);
    setForm({ ...form, title: "", description: "", category: "" });
    load();
  }

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ marginBottom: 24, display: "grid", gap: 8 }}>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="LOST">Lost</option>
          <option value="FOUND">Found</option>
        </select>
        <input
          placeholder="Title (e.g. Black wallet)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <input
          placeholder="Category (e.g. wallet, electronics)"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <button type="submit">Post</button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {items.map((item) => (
            <li
              key={item.id}
              style={{ border: "1px solid #ddd", borderRadius: 6, padding: 10, marginBottom: 8 }}
            >
              <Link to={`/items/${item.id}`}>
                <strong>[{item.type}]</strong> {item.title} — {item.status}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
