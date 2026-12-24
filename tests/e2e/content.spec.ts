import {test,expect} from "@playwright/test"
import {execFileSync} from "node:child_process"
import {accepts,formats,standards,topics,type Exercise} from "../../content/exercise"
import {exercises,samples} from "../../content/samples"

function validate(list:Exercise[]){
 const ids=new Set<string>(), questions=new Set<string>()
 for(const e of list){
 const {id,format,options,code,answer,standard}=e
 if(!id||ids.has(id)||questions.has(e.question)||!e.explanation.trim()||!e.question.trim()||!answer.trim()||!Object.hasOwn(topics,e.topic)||!Object.hasOwn(formats,format)||!["easy","medium","hard"].includes(e.difficulty)||!standards.includes(standard)||e.version!==1)throw Error(id)
 ids.add(id);questions.add(e.question)
 const min=/contains\(|std::integral\b/.test(code+" "+answer)?20:/if constexpr|if \(auto .*;/.test(code+" "+answer)?17:/make_unique/.test(code+" "+answer)?14:/\bauto\b|nullptr|std::move|std::mt19937|\[\]\(/.test(code+" "+answer)?11:0
 if(min&&(standard==="98"||standard==="03"||Number(standard)<min))throw Error(id)
 if(["choice","fill","bug","reason"].includes(format)){
 if(!options||options.length<2||options.length>5||new Set(options).size!==options.length||options.some(o=>!o.trim())||!options.includes(answer)||e.validation!=="option")throw Error(id)
 }else if(options|| (format==="recall"?e.validation!=="none":!["integer","exact"].includes(e.validation)))throw Error(id)
 if(format==="output"&&!code||format==="fill"&&!code.includes("___")||e.validation==="integer"&&!/^-?\d+$/.test(answer))throw Error(id)
 if(accepts(e,answer)!==(format!=="recall")||accepts(e,"?"))throw Error(id)
 }
}
test("catalog unic, cu niveluri, formate și chei de răspuns valide",()=>{
 validate(exercises)
 expect(samples.map(pack=>pack.cards.length)).toEqual([90,25,40,55,35,45,50])
 expect(new Set(exercises.map(e=>e.topic)).size).toBe(33)
 expect(exercises.filter(e=>e.format==="recall")).toHaveLength(6)
 for(const e of exercises)for(const option of e.options??[])
   expect(accepts(e,option),e.id).toBe(option===e.answer)
 for(const [difficulty,n] of Object.entries({easy:77,medium:146,hard:111}))expect(exercises.filter(e=>e.difficulty===difficulty&&e.validation!=="none").length).toBe(n)
 for(const format of Object.keys(formats))expect(exercises.some(e=>e.format===format)).toBeTruthy()
 const choice=exercises.find(e=>e.id==="contains")!
 for(const patch of [{explanation:""},{standard:"98"},{difficulty:"?"},{topic:"?"},{answer:"?"},{validation:"none"}])expect(()=>validate([{...choice,...patch} as Exercise])).toThrow()
 expect(()=>validate([choice,choice])).toThrow()
 expect(accepts(exercises.find(e=>e.id==="separator")!,"4+5")).toBe(false)
})
test("exemplele de afișare se compilează și produc exact rezultatul declarat",({},info)=>{
 for(const standard of standards){
 const list=exercises.filter(e=>e.standard===standard&&e.format==="output")
 if(!list.length)continue
 const source=["iostream","string","cstring","algorithm","vector","map","utility","queue","set","memory",...(standard==="20"?["ranges"]:[])].map(h=>"#include <"+h+">").join("\n")+"\nusing namespace std;\nint main(){\n"+list.map(e=>"{"+e.code+"\ncout << '\\n';}").join("\n")+"\n}"
 const path=info.outputPath("exemple"+standard)
 execFileSync("g++",["-pedantic-errors","-std=c++"+standard,"-x","c++","-","-o",path],{input:source,timeout:15000})
 expect(execFileSync(path,[],{encoding:"utf8",timeout:2000})).toBe(list.map(e=>e.answer+"\n").join(""))
 }
})

test("cele 19 completări se compilează cu standardul declarat",()=>{
 const context:Record<string,string>={
 grupare:"int a=8,b=9;",secundara:"int n=4,i=1;",nul:"int x=3; int* p=&x;",
 find:"int v[]={1,2}; int *a=v, *b=v+2;",
 erase:"vector<int> v(3,-1); vector<int>::iterator it=v.begin();"
 }
 for(const standard of standards){
  const list=exercises.filter(e=>e.format==="fill"&&e.standard===standard)
  if(!list.length)continue
  const headers=["iostream","algorithm","map","vector",...(standard==="20"?["concepts"]:[])]
  const source=headers.map(h=>"#include <"+h+">").join("\n")+"\nusing namespace std;\n"+list.map(e=>{
   const code=e.code.replace("___",e.answer)
   if(["return","factorial","concept"].includes(e.id))return code
   return "void caz_"+e.id+"(){"+(context[e.id]??"")+code+"}"
  }).join("\n")
  execFileSync("g++",["-pedantic-errors","-std=c++"+standard,"-x","c++","-fsyntax-only","-"],{input:source,timeout:15000})
 }
})
test("afișarea este exactă, iar o valoare numerică poate avea semn",()=>{
 const item=(id:string)=>exercises.find(e=>e.id===id)!
 expect(accepts(item("lipire"),"0123")).toBe(false)
 expect(accepts(item("prag"),"Admis")).toBe(false)
 expect(accepts(item("litri")," +04 ")).toBe(true)
 expect(accepts(item("litri"),"4e0")).toBe(false)
})

test("3.0B.2A are 50 de referințe distincte și 10 originale fără atribuire",()=>{
  expect(exercises).toHaveLength(340)
  const sources = new Set<string>()
  const hosts = new Set(["subiecte2025.edu.ro","www.cs.ubbcluj.ro","drive.google.com","profs.info.uaic.ro","admitere.uvt.ro"])
  for(const item of samples.slice(4).flatMap(p=>p.cards.slice(0,-p.added.length))){
    expect(item.format).not.toBe("fill")
    const s=item.source!
    if(item.id.startsWith("cpp-")){
      expect(s).toEqual({kind:"original"})
      continue
    }
    if(s.kind!=="adapted")throw Error(item.id)
    expect(hosts.has(new URL(s.url).hostname)).toBe(true)
    if("key" in s)expect(new URL(s.key).hostname).toBe(new URL(s.url).hostname)
    expect([s.institution,s.session,s.exam,s.number].every(v=>v.trim())).toBe(true)
    expect(s.short.startsWith("BAC")).toBe(item.id.startsWith("bac-"))
    sources.add([s.short,s.year,s.number].join(" "))
  }
  expect(sources.size).toBe(50)
})

test("3.0B.2A verifică numeric rezultatele prin enumerare și execuție C++",({},info)=>{
 const item=(id:string)=>exercises.find(e=>e.id===id)!
 const check=(id:string,n:number)=>expect(item(id).answer,id).toBe(String(n))
 const range=(n:number)=>Array.from({length:n},(_,i)=>i+1)
 const distinct=(n:number)=>new Set(String(n)).size===String(n).length
 check("bac-coduri",range(9999).filter(n=>distinct(n)&&/^[13579]{2}[02468]{2}$/.test(String(n))).length)
 check("bac-limite",range(60).filter(m=>range(60).find(x=>x>=m&&Number.isInteger(Math.sqrt(x)))===49).length)
 check("bac-prag",range(99).filter(n=>n>=10&&n%10>=8&&Math.floor(n/10)>=8).length)
 check("vest-divizibil",range(999).filter(n=>distinct(n)&&n%4===0&&/^[1234]{3}$/.test(String(n))).length)
 check("vest-comutari",range(25).filter(n=>range(25).filter(k=>n%k===0).length%2===1).length)
 check("iasi-simetrie",range(512).map(n=>(n-1).toString(2).padStart(9,"0"))
   .filter(bits=>bits[1]===bits[3]&&bits[2]===bits[6]&&bits[5]===bits[7]).length)
 check("ub-distinct",range(9).filter(x=>1<x&&x<7&&new Set([1,x,7,2,5,9]).size===6).length)
 const cases=[
   ["bac-ordine","f(4);"],["ubb-cifre","cout << f(2032);"],
   ["ubb-putere","cout << count;"],["ubb-insertie","cout << st;"],["cpp-unique","cout << v.size();"]
 ]
 const blocks=cases.map(([id,print],i)=>{
   const code=item(id).code.replace("int b=2","int count=0; int b=2").replace("while(e>0){","while(e>0){ ++count;")
   const fn=id==="bac-ordine"||id==="ubb-cifre"
   return 'namespace t'+i+'{'+(fn?code:"")+' void run(){'+(fn?"":code)+print+" cout << endl;}}"
 })
 const program=["#include <iostream>","#include <algorithm>","#include <vector>","using namespace std;",...blocks,
   "int main(){"+cases.map((_,i)=>"t"+i+"::run();").join("")+"}"].join("\n")
 const binary=info.outputPath("traces")
 execFileSync("g++",["-pedantic-errors","-std=c++98","-x","c++","-","-o",binary],{input:program})
 expect(execFileSync(binary,[],{encoding:"utf8",timeout:2000}).trim().split("\n")).toEqual(cases.map(([id])=>item(id).answer))
})

test("3.0B.3 adaugă 99 de originale fără completări sau regresii de nivel",()=>{
 const items=samples.flatMap(p=>p.added)
 expect(items).toHaveLength(99)
 for(const e of items){
  expect(e.source,e.id).toEqual({kind:"original"})
  expect(e.format,e.id).not.toBe("fill")
  if(e.options){
   if(e.options.length===2) expect([...e.options].sort()).toEqual(["Adevărat","Fals"])
   else expect(e.options.length).toBeGreaterThanOrEqual(3)
   expect(e.options.filter(o=>accepts(e,o))).toEqual([e.answer])
   expect(e.options.every(o=>o.length<=160)).toBe(true)
  }
 }
 // Un concept cu exerciții exclusiv ușoare nu trebuie să piardă nivelul V.
 for(const topic of Object.keys(topics)){
  const pool=exercises.filter(e=>e.topic===topic&&e.validation!=="none")
  const advanced=(e:Exercise)=>e.difficulty!=="easy"
  expect(pool.some(advanced),topic).toBe(pool.filter(e=>!items.includes(e)).some(advanced))
 }
})

test("3.0B.3 verifică toate răspunsurile de urmărire prin calcul, enumerare sau C++",({},info)=>{
 const cases=new Map(samples.flatMap(p=>p.added).filter(e=>e.format==="trace").map(e=>[e.id,e]))
 function check(id:string,value:number|string){
  expect(cases.get(id)!.answer,id).toBe(String(value))
  cases.delete(id)
 }
 const range=(n:number)=>Array.from({length:n},(_,i)=>i)
 check("stl-hash",(12/8).toFixed(1).replace(".",","))
 const visits=(n:number):number=>n===1?0:n+2*visits(n/2)
 check("cost-etaje",visits(16))
 check("bac-perechi",range(37).filter(i=>i%2&&36%i===0).length)
 const groups="2244422225".match(/(.)\1*/g)!
 check("bac-platou",1+"2244422225".indexOf(groups.sort((a,b)=>b.length-a.length)[0]))
 check("bac-contur",range(24).filter(i=>i<6||i>=18||i%6===0||i%6===5).length)
 const data=[8,4,2,8,2,4,5]
 const freq=(n:number)=>data.filter(x=>x===n).length
 check("bac-mod",data.sort((a,b)=>freq(b)-freq(a)||a-b)[0])
 check("bac-grade",[3,2,2,1,1,1].reduce((a,b)=>a+b)/2)
 check("bac-frunze",[1,2,3,4,5,6].filter(i=>![1,1,1,3,3].includes(i)).length)
 const letters=[..."abc"]
 const words=letters.flatMap(a=>letters.flatMap(b=>letters.map(c=>a+b+c))).filter(s=>!/(.)\1/.test(s))
 check("bac-parole",words[words.indexOf("acb")+1])
 check("bac-insertii",[1,3,5,7,9].filter(n=>n>4).length)
 const pairs=(n:number)=>n*(n-1)/2
 check("adm-componente",Math.max(...range(9).slice(1).flatMap(a=>range(9-a).slice(1).map(b=>pairs(a)+pairs(b)+pairs(9-a-b)))))
 check("adm-cicluri",17-(12-1))
 const queue=[1],adj=[[],[2,3],[1,5],[1,4],[3,5],[2,4,6],[5]]
 for(const v of queue)for(const w of adj[v])if(!queue.includes(w))queue.push(w)
 check("adm-bfs",queue.join(""))
 check("adm-arbore",range(18).find(k=>1+3*k-k===17)!)
 check("adm-biti",range(64).map(i=>i.toString(2)).filter(s=>!s.includes("11")&&s.replaceAll("0","").length===3).length)
 function permutations(s:string):string[]{
  return s?[...s].flatMap(c=>permutations(s.replace(c,"")).map(t=>c+t)):[""]
 }
 check("adm-permutari",1+permutations("12345").indexOf("23145"))
 const sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
 check("adm-submultimi",range(256).filter(m=>sum(range(8).map(i=>m&(1<<i)?i+1:0))%2).length)
 const a=[4,2,7,3,5]
 check("adm-capacitate",Math.min(...range(6).flatMap(i=>range(6).slice(i).map(j=>Math.max(sum(a.slice(0,i)),sum(a.slice(i,j)),sum(a.slice(j)))))))
 const countPairs=(values:number[],accept:(x:number,y:number)=>boolean)=>sum(values.map((x,i)=>values.slice(i+1).filter(y=>accept(x,y)).length))
 check("adm-inversiuni",countPairs([4,1,3,2,5],(x,y)=>x>y))
 check("adm-resturi",countPairs([1,2,3,4,5,6,7],(x,y)=>(x+y)%3===0))
 check("cpp-cadre",range(5).length)
 check("cpp-ramura",range(9).filter(i=>(i+1)%3===0).length)
 for(const [id,call] of [["bac-sarituri","cout<<f(7);"],["adm-ramuri","f(5);cout<<leaves;"],["adm-ordine","f(3);"],["cpp-fold","cout<<suma(2,4,7);"]]){
  const item=cases.get(id)!
  const code=item.code.replace("if(n<2) return;","if(n<2){++leaves;return;}")
  const path=info.outputPath(id)
  execFileSync("g++",["-pedantic-errors","-std=c++"+item.standard,"-x","c++","-","-o",path],{
   input:"#include <iostream>\nusing namespace std; int leaves=0;\n"+code+"\nint main(){"+call+"}"
  })
  check(id,execFileSync(path,[],{encoding:"utf8",timeout:2000}))
 }
 expect([...cases.keys()]).toEqual([])
})

import {growth,growthGroups} from "../../content/algorithms/growth"
test("3.0C.1 distribuție, grile și separarea enunțurilor",()=>{
 expect(Object.fromEntries(Object.entries(growthGroups).map(([k,v])=>[k,v.length]))).toEqual({
   loops:6,notation:4,sorting:5,recursion:6,space:4,graphs:5,stl:5,optimization:5
 })
 expect(samples[3].cards.slice(15)).toEqual(growth)
 expect(["easy","medium","hard"].map(d=>growth.filter(e=>e.difficulty===d).length)).toEqual([10,18,12])
 const normalized=new Set<string>()
 for(const e of exercises){
   const q=e.question.toLowerCase().replace(/\s+/g," ").trim()
   expect(normalized.has(q),e.id).toBe(false)
   normalized.add(q)
   if(e.options?.length===2) expect([...e.options].sort()).toEqual(["Adevărat","Fals"])
   for(const option of e.options??[])expect(option.length,e.id).toBeLessThanOrEqual(160)
 }
 for(const e of growth){
   expect(e.source).toEqual({kind:"original"})
   expect(e.format).not.toBe("fill")
   if(e.options?.some(t=>t.includes("O(")))expect(e.question,e.id).toMatch(/strânsă limită|adevărată/)
 }
})

test("3.0C.1 verifică toate rezultatele numerice și contraexemplul prin execuție sau enumerare",({},info)=>{
 const cases=new Map(growth.filter(e=>e.format==="trace").map(e=>[e.id,e]))
 function check(id:string,value:number){
   expect(cases.get(id)?.answer,id).toBe(String(value))
   cases.delete(id)
 }
 const code=["pas-constant","dublari","fib-iteratii","cursor-comun"].map(id=>growth.find(e=>e.id===id)!.code)
 const binary=info.outputPath("bucle")
 execFileSync("g++",["-std=c++98","-pedantic-errors","-x","c++","-","-o",binary],{input:`
 #include <iostream>
 int visits=0;
 void vizita(){++visits;}
 int main(){
   {${code[0]} std::cout<<k<<" ";}
   {int steps=0; ${code[1].replace("x *= 2;","{x *= 2; ++steps;}")} std::cout<<steps<<" ";}
   {int steps=0; ${code[2].replace("a + b","(++steps, a + b)")} std::cout<<steps<<" ";}
   for(int n=1;n<100;n++){ visits=0; ${code[3]} if(visits!=n)return 1; }
 }`})
 const results=execFileSync(binary,[],{encoding:"utf8",timeout:2000}).trim().split(" ").map(Number)
 check("pas-constant",results[0]);check("dublari",results[1]);check("fib-iteratii",results[2])
 let cells=0
 for(let i=0;i<12;i++)for(let j=i;j<12;j++)cells++
 check("perechi-diagonala",cells)
 let probes=0
 for(let n=63;n;n=Math.floor(n/2))probes++
 check("jumatati",probes)
 function merge(a:number[],b:number[]){
   let count=0
   while(a.length&&b.length){count++;(a[0]<b[0]?a:b).shift()}
   return count
 }
 check("interclasare-max",merge([1,2,3,5,7,9,11],[4,6,8,10,12]))
 function sortCost(a:number[]):number{
   if(a.length<2)return 0
   const l=a.filter((_,i)=>i%2===0),r=a.filter((_,i)=>i%2===1)
   return sortCost(l)+sortCost(r)+merge(l,r)
 }
 check("merge-exact",sortCost(Array.from({length:16},(_,i)=>i)))
 function prefixes(s=""):number{
   if(s.length===5)return 1
   return 1+prefixes(s+"0")+(s.endsWith("1")?0:prefixes(s+"1"))
 }
 check("fara-vecini",prefixes())
 const lists=Array.from({length:10},()=>[] as number[])
 for(let k=0;k<14;k++){
   const u=k%10,v=(u+1+Math.floor(k/10))%10
   lists[u].push(v);lists[v].push(u)
 }
 check("liste-intrari",lists.flat().length)
 const queue=[1]
 let peak=1
 while(queue.length){
   const i=queue.shift()!
   if(i*2<=127)queue.push(i*2,i*2+1)
   peak=Math.max(peak,queue.length)
 }
 check("frontiera-arbore",peak)
 let capacity=0,moved=0
 for(let size=0;size<17;size++)if(size===capacity){moved+=size;capacity=2*size||1}
 check("push-copii",moved)
 let q=1
 while(9000+10*q>=1000*q)q++
 check("prag-interogari",q)
 expect([...cases.keys()]).toEqual([])
 const window=growth.find(e=>e.id==="ferestre-negative")!
 expect(window.options!.filter(o=>{
   const a=o.slice(1,-1).replaceAll("−","-").split(",").map(Number)
   let best=0,actual=0,sum=0,left=0
   for(const [i,x] of a.entries()){
     sum+=x
     while(sum>5)sum-=a[left++]
     actual=Math.max(actual,i-left+1)
     for(let j=0;j<=i;j++)if(a.slice(j,i+1).reduce((a,b)=>a+b)<=5)best=Math.max(best,i-j+1)
   }
   return actual!==best
 })).toEqual([window.answer])
})
