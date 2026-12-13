// The order is shared by diagram nodes, matrix columns and score vectors.
export const pages = ['수학 사전', '질문 게시판', '강의 노트'];
export const outgoing = [[1, 2], [0], [0, 2]];

export function transition(jump: number) {
  return pages.map((_, to) =>
    outgoing.map(
      links =>
        jump / pages.length +
        (links.includes(to) ? (1 - jump) / links.length : 0)
    )
  );
}
export function redistribute(matrix: number[][], scores: number[]) {
  return matrix.map(row =>
    row.reduce(
      (sum, probability, source) => sum + probability * scores[source],
      0
    )
  );
}
export function initialScores() {
  return pages.map(() => 1 / pages.length);
}
