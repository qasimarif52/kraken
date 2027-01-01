
export const formatDate = (time) => (time ? new Date(time).toLocaleString() : "");

export const formatFee = (fee) =>
  fee?.cost ? `${fee.cost} ${fee.currency ?? ""}` : "";

export const formatMoves = (moves) =>
  moves.map((m) => `${m.direction ?? ""} ${m.amount} ${m.ticker}`.trim()).join(", ");
