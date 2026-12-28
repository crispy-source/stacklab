// „340 de carduri”, „25 de carduri”, „12 carduri”.
const counted = (one: string, many: string) => (n: number) =>
  n === 1 ? "1 " + one : n + (n > 0 && (n % 100 === 0 || n % 100 >= 20) ? " de " : " ") + many

export const cards = counted("card", "carduri")
export const exercises = counted("exercițiu", "exerciții")
