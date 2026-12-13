export type Pair = [number, number];
export type Token = { word: string; q: Pair; k: Pair; v: Pair };

// One attention head with two features. The locations score equally for
// "배를" on purpose: the same attention weights can carry different values.
export function sentence(port: boolean): Token[] {
  return [
    { word: '나는', q: [0, 1], k: [0, 1], v: [0, 0] },
    port
      ? { word: '항구에서', q: [1, 2], k: [1, 3], v: [0, 1] }
      : { word: '과수원에서', q: [2, 0], k: [2, 1], v: [1, 0] },
    { word: '커다란', q: [1, 0], k: [1, 0], v: [0.2, 0.2] },
    { word: '배를', q: [2, 1], k: [1, -1], v: [0.5, 0.5] },
    { word: '봤다', q: [1, -1], k: [1, 1], v: [0, 0] },
  ];
}
export function attention(tokens: Token[], masked: boolean) {
  const scores = tokens.map(({ q }) =>
    tokens.map(({ k }) => q[0] * k[0] + q[1] * k[1])
  );
  const logits = scores.map((row, i) =>
    row.map((score, j) =>
      masked && j > i ? -Infinity : score / Math.sqrt(tokens[i].q.length)
    )
  );
  const weights = logits.map(row => {
    // Subtracting a constant from every logit keeps softmax numerically stable.
    const max = Math.max(...row);
    const exp = row.map(x => Math.exp(x - max));
    const total = exp.reduce((a, b) => a + b, 0);
    return exp.map(x => x / total);
  });
  const parts = weights.map(row =>
    row.map((w, j): Pair => [w * tokens[j].v[0], w * tokens[j].v[1]])
  );
  const outputs = parts.map(row =>
    row.reduce<Pair>((acc, v) => [acc[0] + v[0], acc[1] + v[1]], [0, 0])
  );
  return { scores, logits, weights, parts, outputs };
}
