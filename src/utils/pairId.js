// utils/pairId.js
export const pairId = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
