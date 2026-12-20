// Erorile de validare din aplicație și motor sunt deja în română.
export function message(error: unknown): string {
  if (error instanceof SyntaxError) return "Document JSON invalid."
  if (error instanceof DOMException) {
    if (error.name === "QuotaExceededError") return "Spațiul de stocare locală este insuficient."
    if (error.name === "SecurityError") return "Browserul a blocat accesul la stocarea locală."
    return "Browserul nu a putut accesa datele locale."
  }
  if (error instanceof TypeError || error instanceof RangeError) return "Date incompatibile sau incomplete."
  return error instanceof Error ? error.message : "Acțiune eșuată."
}
