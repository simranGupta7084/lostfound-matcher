import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMatches, confirmMatch } from "./api.js";

export default function ItemDetail() {
  const { id } = useParams();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getMatches(id);
    setMatches(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleConfirm(matchId) {
    await confirmMatch(matchId);
    load();
  }

  if (loading) return <p>Loading matches...</p>;

  return (
    <div>
      <h2>Suggested matches</h2>
      {matches.length === 0 && <p>No matches found yet.</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {matches.map((m) => (
          <li
            key={m.matchId}
            style={{ border: "1px solid #ddd", borderRadius: 6, padding: 10, marginBottom: 8 }}
          >
            <div>
              <strong>{m.matchedItem.title}</strong> ({m.matchedItem.type})
            </div>
            <div>Similarity score: {m.score.toFixed(3)}</div>
            {m.confirmed ? (
              <em>Confirmed</em>
            ) : (
              <button onClick={() => handleConfirm(m.matchId)}>Confirm match</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
