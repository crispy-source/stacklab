import {topics,type Topic} from "./exercise"

export const concepts=Object.keys(topics) as Topic[]
export const prerequisites:Record<Topic,Topic[]>={
 variables:[], expressions:["variables"], integers:["expressions"], io:["variables"],
 boolean:["expressions"], conditions:["boolean"], loops:["conditions"],
 digits:["integers","loops"], divisors:["integers"], arrays:["variables"],
 functions:["expressions"], traversal:["arrays","loops"], frequency:["traversal"],
 matrix:["traversal"], strings:["arrays"], search:["traversal"], sort:["traversal"],
 references:["variables"], pointers:["variables"], calls:["functions"], recursion:["calls","conditions"],
 classes:["functions"], containers:["arrays","classes"], iterators:["containers","loops"],
 hash:["containers"], cost:["loops"], lifetime:["variables","functions"], dynamic:["pointers","lifetime"],
 graph:["traversal"], backtrack:["recursion"], templates:["functions"], move:["references","lifetime"], safety:["pointers","lifetime"]
}

export function validateGraph(graph:typeof prerequisites){
 const active=new Set<Topic>(), done=new Set<Topic>()
 function check(id:Topic){
  if(done.has(id))return
  if(!Object.hasOwn(topics,id)||!Object.hasOwn(graph,id))throw Error("Concept necunoscut: "+id)
  if(active.has(id))throw Error("Ciclu la "+id)
  active.add(id)
  if(new Set(graph[id]).size!==graph[id].length)throw Error("Legătură duplicată: "+id)
  graph[id].forEach(check)
  active.delete(id)
  done.add(id)
 }
 if(Object.keys(graph).length!==concepts.length)throw Error("Lista de concepte diferă de graf.")
 concepts.forEach(check)
}
