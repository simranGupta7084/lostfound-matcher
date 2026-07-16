// Lightweight TF-IDF + cosine similarity, no external ML library needed.
// Good enough for a small corpus (a few hundred item descriptions) and easy to explain in an interview.

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function termFrequency(tokens) {
  const tf = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  const total = tokens.length || 1;
  for (const k in tf) tf[k] = tf[k] / total;
  return tf;
}

// docs: array of raw strings (the corpus to compute IDF against)
function inverseDocumentFrequency(docsTokens) {
  const idf = {};
  const N = docsTokens.length;
  const df = {};

  docsTokens.forEach((tokens) => {
    const seen = new Set(tokens);
    seen.forEach((t) => {
      df[t] = (df[t] || 0) + 1;
    });
  });

  for (const term in df) {
    idf[term] = Math.log((N + 1) / (df[term] + 1)) + 1; // smoothed idf
  }
  return idf;
}

function tfidfVector(tokens, idf) {
  const tf = termFrequency(tokens);
  const vec = {};
  for (const term in tf) {
    vec[term] = tf[term] * (idf[term] || 0);
  }
  return vec;
}

function cosineSimilarity(vecA, vecB) {
  const terms = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let dot = 0,
    magA = 0,
    magB = 0;

  terms.forEach((t) => {
    const a = vecA[t] || 0;
    const b = vecB[t] || 0;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  });

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Given a target description and a list of candidate items ({ id, description }),
 * returns candidates sorted by similarity score (highest first).
 */
function rankMatches(targetDescription, candidates) {
  const allTexts = [targetDescription, ...candidates.map((c) => c.description)];
  const allTokens = allTexts.map(tokenize);
  const idf = inverseDocumentFrequency(allTokens);

  const targetVec = tfidfVector(allTokens[0], idf);

  return candidates
    .map((c, i) => {
      const vec = tfidfVector(allTokens[i + 1], idf);
      return { id: c.id, score: cosineSimilarity(targetVec, vec) };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = { tokenize, rankMatches, cosineSimilarity, tfidfVector, inverseDocumentFrequency };
