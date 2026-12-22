import {test,expect} from "@playwright/test"
import {prerequisites,validateGraph,concepts} from "../../content/concepts"
import {catalog,exercises} from "../../content/samples"
import {knowledge} from "../../web/src/services/knowledge"
import type {Visit} from "../../web/src/services/session"

test("graful are referințe valide, fără cicluri și praguri accesibile",()=>{
 validateGraph(prerequisites)
 expect(()=>validateGraph({...prerequisites,variables:["loops"]})).toThrow(/Ciclu/)
 expect(()=>validateGraph({...prerequisites,loops:["inexistent" as never]})).toThrow(/necunoscut/)
 for(const id of concepts)expect(exercises.filter(e=>e.topic===id&&e.validation!=="none").length).toBeGreaterThanOrEqual(3)
})
function response(key:string,at:number,correct=true):Visit{
 const e=catalog.get(key)!
 return {event:"vizita"+at,viewed:at-1,topics:[],difficulty:e.difficulty,id:exercises.indexOf(e)+1,exercise:e.id,version:e.version,submission:{answer:correct?e.answer:e.options?.find(o=>o!==e.answer)??"?",assisted:false,at,result:correct?"correct":"incorrect"}}
}
test("expunere, ajutor, deduplicare și dovezi recente",()=>{
 const steps:Visit[]=[]
 const project=()=>knowledge([{steps,elapsed:0},{steps:structuredClone(steps),elapsed:0}])
 const variables=()=>project().nodes.find(c=>c.id==="variables")!
 const needs=()=>project().nodes.find(c=>c.id==="expressions")!.missing
 expect(variables().stage).toBe(0)
 steps.push({...response("litri",4),event:undefined},{...response("litri",6),submission:undefined,completed:8,bookmarked:7})
 expect(variables().stage).toBe(1)
 steps.push({...response("litri",10),revealed:9})
 expect(variables().assisted).toBe(1)
 expect(project().attempts).toHaveLength(0)
 steps.push(response("litri",11,false),response("litri",12),response("litri",13))
 expect(variables().stage).toBe(2)
 expect(variables().attempts).toHaveLength(3)
 expect(needs()).toEqual(["variables"])
 steps.push(response("litera",14))
 expect(needs()).toEqual([])
 expect(variables().stage).toBe(3)
 steps.push(response("schimb",15),response("litri",86400011))
 expect(variables().stage).toBe(3)
 steps.push(response("litri",86400012))
 expect(variables().stage).toBe(4)
 const earned=variables().milestones
 expect(earned.map(x=>x.proof.length)).toEqual([2,4])
 steps.push(response("litera",86400013,false),response("schimb",86400014,false))
 expect(variables().stage).toBe(2)
 expect(variables().milestones).toEqual(earned)
 expect(variables().highestStage).toBe(4)
 expect(project().correct).toBe(6)
})

import {beforeReview} from "../../content/revision"

test("competențele recunosc toate variantele istorice fără să se bazeze pe verdictul salvat",()=>{
 for(const [id,old] of beforeReview){
  if(!old.options)continue
  const key=old.answer??catalog.get(id)!.answer
  for(const answer of old.options){
   const step=response(id,10)
   step.submission!.answer=answer
   const result=knowledge([{steps:[step],elapsed:0}])
   expect(result.attempts,id).toHaveLength(1)
   expect(result.correct,id).toBe(Number(answer===key))
  }
 }
})
