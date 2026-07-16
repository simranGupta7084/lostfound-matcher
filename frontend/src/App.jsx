import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import ItemFeed from "./ItemFeed.jsx";
import ItemDetail from "./ItemDetail.jsx";

export default function App() {
  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20, fontFamily: "sans-serif" }}>
      <h1>
        <Link to="/" style={{ textDecoration: "none", color: "#004c99" }}>
          Campus Lost &amp; Found
        </Link>
      </h1>
      <Routes>
        <Route path="/" element={<ItemFeed />} />
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </div>
  );
}
