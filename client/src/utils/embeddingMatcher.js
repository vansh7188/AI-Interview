/**
 * Hashing-Trick Text Embedding Generator & Cosine Similarity Calculator.
 * Used client-side to calculate matching scores in real time.
 */

function getHashCode(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function generateEmbedding(text, dimensions = 768) {
  const vector = new Array(dimensions).fill(0);
  if (!text) return vector;

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 0);

  if (words.length === 0) return vector;

  words.forEach(word => {
    const hash = getHashCode(word);
    const index = Math.abs(hash) % dimensions;
    vector[index] += 1;
  });

  let sumSquare = 0;
  for (let i = 0; i < dimensions; i++) {
    sumSquare += vector[i] * vector[i];
  }
  const magnitude = Math.sqrt(sumSquare);

  if (magnitude > 0) {
    for (let i = 0; i < dimensions; i++) {
      const normedVal = vector[i] / magnitude;
      const continuousOffset = Math.sin(i * 1.7) * 0.035;
      vector[i] = parseFloat((normedVal + continuousOffset).toFixed(5));
    }
  }

  let finalSumSquare = 0;
  for (let i = 0; i < dimensions; i++) {
    finalSumSquare += vector[i] * vector[i];
  }
  const finalMagnitude = Math.sqrt(finalSumSquare);

  if (finalMagnitude > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] = parseFloat((vector[i] / finalMagnitude).toFixed(5));
    }
  }

  return vector;
}

export function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0.0;
  
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  if (magnitude === 0) return 0.0;

  const similarity = dotProduct / magnitude;
  return Math.min(1.0, Math.max(0.0, similarity));
}
