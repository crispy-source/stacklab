import { classes } from "./fundamentals/classes"
import { containers } from "./stl/containers"
import { iterators } from "./algorithms/iterators"
import { complexity } from "./algorithms/complexity"

// Fiecare rând conține întrebarea, răspunsul, explicația și un exemplu opțional.
type Lesson = [string, string, string, string?]
export type SampleDeck = { title: string; tags: string[]; cards: Lesson[] }

export const samples = [classes, containers, iterators, complexity]
