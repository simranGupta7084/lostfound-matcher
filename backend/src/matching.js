// TF-IDF + cosine similarity, hand-rolled (no external ML lib needed).
// Same math you already used in the Customer Behavior project — reused here
// for text similarity instead of numeric feature similarity.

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
  for (const k in tf) tf[k] /= total;
  return tf;
}

// docs: array of token arrays
function inverseDocumentFrequency(docs) {
  const idf = {};
  const N = docs.length;
  const vocab = new Set(docs.flat());
  for (const term of vocab) {
    const containing = docs.filter((d) => d.includes(term)).length;
    idf[term] = Math.log(N / (1 + containing)) + 1; // smoothed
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
  for (const term of terms) {
    const a = vecA[term] || 0;
    const b = vecB[term] || 0;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Given a target item's text and a list of candidate items ({id, text}),
 * return candidates scored and sorted by similarity, highest first.
 */
function rankMatches(targetText, candidates) {
  const targetTokens = tokenize(targetText);
  const candidateTokens = candidates.map((c) => tokenize(c.text));
  const allDocs = [targetTokens, ...candidateTokens];
  const idf = inverseDocumentFrequency(allDocs);

  const targetVec = tfidfVector(targetTokens, idf);

  return candidates
    .map((c, i) => ({
      id: c.id,
      score: cosineSimilarity(targetVec, tfidfVector(candidateTokens[i], idf)),
    }))
    .sort((a, b) => b.score - a.score);
}

module.exports = { rankMatches, tokenize };
