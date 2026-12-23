import {concepts,prerequisites} from "../../../content/concepts"
import {accepts,topics,type Topic} from "../../../content/exercise"
import {forSelection} from "../../../content/revision"
import {catalog,exercises} from "../../../content/samples"
import type {Log, Visit} from "./session"
import type {Lab} from "./model"

type Attempt={id:string;exercise:string;at:number;correct:boolean}
type Milestone={id:string;at:number;proof:string[]}
export const stages=["Neexplorat","În explorare","În exersare","Competență demonstrată","Competență consolidată"] as const
const day=86400000

function progress(topic:Topic,views:Visit[]){
 const [name,family]=topics[topic]
 const pool=exercises.filter(e=>e.topic===topic&&e.validation!=="none")
 const advanced=pool.some(e=>e.difficulty!=="easy")
 const advancedEvents=new Set<string>()
 const pending:Attempt[]=[]
 const attempts:(Attempt & {highestStage:number})[]=[]
 let assisted=0
 for(const step of views){
  const s=step.submission
  const e=forSelection(catalog.get(step.exercise!)!,s?.answer)
  if(e.validation==="none")continue
  if(s?.assisted||step.revealed!==undefined&&(!s||step.revealed<s.at)){assisted++;continue}
  if(!s||s.at<step.viewed||!s.answer.trim()||s.answer.length>160||e.options&&!e.options.includes(s.answer))continue
  if(step.difficulty!=="easy")advancedEvents.add(step.event+"/answer")
  pending.push({id:step.event+"/answer",exercise:e.id,at:s.at,correct:accepts(e,s.answer)})
 }
 pending.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id,"en"))
 const latest=new Map<string,Attempt>(), firstSuccess=new Map<string,Attempt>()
 const milestones:Milestone[]=[]
 let stage=views.length?1:0
 let highestStage=stage
 let solved:Attempt[]=[]
 for(const a of pending){
  latest.set(a.exercise,a)
  if(a.correct&&!firstSuccess.has(a.exercise))firstSuccess.set(a.exercise,a)
  solved=[...latest.values()].filter(x=>x.correct)
  const repeated=solved.find(x=>x.at-firstSuccess.get(x.exercise)!.at>=day)
  const varied=!advanced||solved.some(x=>advancedEvents.has(x.id))
  stage=solved.length<2?2:solved.length>=3&&varied&&repeated?4:3
  highestStage=Math.max(highestStage,stage)
  attempts.push({...a,highestStage})
  // Pragurile istorice rămân câștigate chiar dacă o greșeală schimbă starea curentă.
  for(const n of [3,4]){
   if(stage<n||milestones.length>=n-2)continue
   const proof=solved.map(x=>x.id)
   if(n===4)proof.push(firstSuccess.get(repeated!.exercise)!.id)
   milestones.push({id:"v1/"+topic+"/"+(n===3?"demonstrat":"consolidat"),at:a.at,proof})
  }
 }
 return {id:topic,name,family,stage,highestStage,state:stages[stage],views:views.length,assisted,attempts,
  assessed:latest.size,available:pool.length,solved:solved.length,prerequisites:prerequisites[topic],milestones}
}

// Proiecție comună pentru sesiuni active, arhivă și consumatorii viitori.
export function knowledge(logs:Log[]){
 const seen=new Set<string>(),completed=new Set<number>(),recent=new Map<number,number>()
 const groups=new Map(concepts.map(k=>[k,[] as Visit[]]))
 for(const log of logs)for(const step of log.steps){
  if(step.completed!==undefined)completed.add(step.id)
  recent.set(step.id,Math.max(recent.get(step.id)??0,step.viewed))
  if(!step.event||seen.has(step.event)||!step.exercise)continue
  const e=catalog.get(step.exercise)
  if(!e||e.version!==step.version)continue
  seen.add(step.event)
  groups.get(e.topic)!.push(step)
 }
 const states=concepts.map(id=>progress(id,groups.get(id)!))
 const demonstrated=new Set(states.filter(c=>c.stage>=3).map(c=>c.id))
 const nodes=states.map(c=>({...c,missing:c.prerequisites.filter(k=>!demonstrated.has(k))}))
 const attempts=nodes.flatMap(c=>c.attempts)
 return {nodes,attempts,correct:attempts.filter(a=>a.correct).length,completed,recent,
  explored:nodes.filter(c=>c.views).length,demonstrated:demonstrated.size}
}
export const overview=(lab:Pick<Lab,"records"|"runs">)=>knowledge([...lab.records,...Object.values(lab.runs)])
