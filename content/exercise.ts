import type { Source } from "./exams/sources"
import type { Difficulty } from "../web/src/services/session"

export const formats={recall:"Recapitulare",output:"Ce se afișează?",choice:"Alegere multiplă",bug:"Găsește eroarea",trace:"Urmărește execuția",fill:"Completează expresia",reason:"Raționament algoritmic"}
export const standards=["98","03","11","14","17","20"] as const
export type Standard=typeof standards[number]
export type Format=keyof typeof formats
export type Family="CORE"|"LOGIC"|"MEMORY"|"NEXUS"
export const topics = {
  variables: ["Variabile", "CORE"],
  expressions: ["Expresii", "CORE"],
  integers: ["Aritmetică întreagă", "CORE"],
  io: ["Citire și afișare", "CORE"],
  boolean: ["Logică booleană", "CORE"],
  conditions: ["Condiții", "CORE"],
  loops: ["Bucle", "CORE"],
  digits: ["Cifre", "LOGIC"],
  divisors: ["Divizibilitate", "LOGIC"],
  arrays: ["Tablouri", "MEMORY"],
  functions: ["Funcții", "CORE"],
  traversal: ["Parcurgeri", "LOGIC"],
  frequency: ["Frecvențe", "LOGIC"],
  matrix: ["Matrice", "NEXUS"],
  strings: ["Șiruri de caractere", "MEMORY"],
  search: ["Căutare", "LOGIC"],
  sort: ["Sortare", "LOGIC"],
  references: ["Referințe", "MEMORY"],
  pointers: ["Pointeri", "MEMORY"],
  calls: ["Stiva apelurilor", "MEMORY"],
  recursion: ["Recursivitate", "LOGIC"],
  classes: ["Clase și structuri", "CORE"],
  containers: ["Containere", "NEXUS"],
  iterators: ["Iteratori", "NEXUS"],
  hash: ["Dispersie", "NEXUS"],
  cost: ["Complexitate", "LOGIC"],
  lifetime: ["Durata de viață", "MEMORY"],
  dynamic: ["Memorie dinamică", "MEMORY"],
  graph: ["Grafuri și arbori", "NEXUS"],
  backtrack: ["Backtracking", "LOGIC"],
  templates: ["Șabloane", "CORE"],
  move: ["Mutarea resurselor", "MEMORY"],
  safety: ["Comportament nedefinit", "MEMORY"],
} as const satisfies Record<string,readonly [string,Family]>
export type Topic=keyof typeof topics
export type Exercise={source?:Source;id:string;version:number;topic:Topic;difficulty:Difficulty;standard:Standard;format:Format;question:string;answer:string;explanation:string;code:string;options?:string[];validation:"none"|"exact"|"integer"|"option"}
export function unit(difficulty:Difficulty,topic:Topic,standard:Standard="98"){
 return (id:string,format:Format,question:string,answer:string,explanation:string,code="",alternatives?:string[],minimum:Standard=standard):Exercise=>{
 const options=alternatives?.slice()
 if(options)options.splice([...id].reduce((n,c)=>(31*n+c.charCodeAt(0))>>>0,0)%(options.length+1),0,answer)
 return {id,version:1,difficulty,topic,standard:minimum,format,question,answer,explanation,code,options,validation:format==="recall"?"none":options?"option":format==="output"?"exact":/^-?\d+$/.test(answer)?"integer":"exact"}
 }
}
export function accepts(e:Exercise,answer:string){
 if(e.validation==="none")return false
 if(e.validation==="integer")return /^[+-]?\d+$/.test(answer.trim())&&Number(answer)===Number(e.answer)
 return answer===e.answer
}
