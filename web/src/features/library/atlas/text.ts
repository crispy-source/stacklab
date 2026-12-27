// „340 de carduri”, „25 de carduri”, „12 carduri”.
export const cards = (n: number) =>
  n === 1 ? "1 card" : n + (n > 0 && (n % 100 === 0 || n % 100 >= 20) ? " de" : "") + " carduri"
