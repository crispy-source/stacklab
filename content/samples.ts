import {growth} from "./algorithms/growth"
import {classes} from "./fundamentals/classes"
import {basics} from "./fundamentals/basics"
import {iteration} from "./fundamentals/iteration"
import {functions} from "./fundamentals/functions"
import {advanced} from "./fundamentals/advanced"
import {containers} from "./stl/containers"
import {iterators} from "./algorithms/iterators"
import {complexity} from "./algorithms/complexity"
import {algorithms} from "./algorithms/advanced"
import {sequences} from "./algorithms/sequences"
import {topics,type Exercise} from "./exercise"

import {bacCards} from "./exams/bac"
import {admissionCards} from "./exams/admission"
import {originalCards} from "./exams/advanced"

import {foundations} from "./fundamentals/practice"
import {depth} from "./fundamentals/depth"
import {selection} from "./stl/selection"
import {practice, analysis} from "./algorithms/practice"
import {bacPractice, admissionPractice} from "./exams/practice"

export const basePacks=[
 {title:"Fundamente C++",tags:["Bazele limbajului","Clase","Referințe"],cards:[...basics,...iteration,...functions,...classes,...advanced]},
 {title:"Containere STL",tags:["STL","Vectori","Mapări"],cards:[...containers,...algorithms.filter(e=>e.topic==="hash")]},
 {title:"Iteratori și algoritmi",tags:["STL","Algoritmi"],cards:[...sequences,...iterators,...algorithms.filter(e=>e.topic!=="hash"&&e.topic!=="cost")]},
 {title:"Complexitate și dispatch",tags:["Complexitate","Funcții"],cards:[...complexity,...algorithms.filter(e=>e.topic==="cost")]}
]
export const expansion=[
 {title:"BAC · Informatică", tags:["BAC 2025","Mate-info","Științe ale naturii"],cards:bacCards},
 {title:"Admitere · Informatică",tags:["UBB","UniBuc","UAIC","UVT"],cards:admissionCards},
 {title:"Aprofundare C++",tags:["Original STACKLAB","C++ modern"],cards:originalCards},
]
// Pachetele anterioare rămân separate pentru migrarea arhivelor vechi.
const additions=[foundations,selection,practice,analysis,bacPractice,admissionPractice,depth]
export const samples=[...basePacks,...expansion].map((pack,i)=>{
 const added=additions[i].map((item):Exercise=>({...item,source:{kind:"original"}}))
 const newest=pack.title==="Complexitate și dispatch" ? growth : []
 return {...pack,added,newest,cards:[...pack.cards,...added,...newest]}
})
export const exercises=samples.flatMap(s=>s.cards)
export const catalog=new Map(exercises.map(e=>[e.id,e]))
export function material(e:Exercise){
 return {question:e.question,answer:e.answer,explanation:e.explanation,code:e.code,language:"cpp",difficulty:e.difficulty,exercise:e.id,version:e.version,tags:[topics[e.topic][0]]}
}
