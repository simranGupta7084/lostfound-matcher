const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function getItems(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE_URL}/items${qs ? `?${qs}` : ""}`);
  return res.json();
}

export async function createItem(data) {
  const res = await fetch(`${BASE_URL}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getMatches(itemId) {
  const res = await fetch(`${BASE_URL}/items/${itemId}/matches`);
  return res.json();
}

export async function confirmMatch(matchId) {
  const res = await fetch(`${BASE_URL}/matches/${matchId}/confirm`, {
    method: "PATCH",
  });
  return res.json();
}
