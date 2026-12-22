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
 expect(samples.map(pack=>pack.cards.length)).toEqual([86,10,35,10,20,30,10])
 expect(new Set(exercises.map(e=>e.topic)).size).toBe(33)
 expect(exercises.filter(e=>e.format==="recall")).toHaveLength(4)
 for(const e of exercises)for(const option of e.options??[])
   expect(accepts(e,option),e.id).toBe(option===e.answer)
 for(const [difficulty,n] of Object.entries({easy:58,medium:82,hard:57}))expect(exercises.filter(e=>e.difficulty===difficulty&&e.validation!=="none").length).toBe(n)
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
 const source=["iostream","string","cstring","algorithm","vector","map","utility"].map(h=>"#include <"+h+">").join("\n")+"\nusing namespace std;\nint main(){\n"+list.map(e=>"{"+e.code+"\ncout << '\\n';}").join("\n")+"\n}"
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
  expect(exercises).toHaveLength(201)
  const sources = new Set<string>()
  const hosts = new Set(["subiecte2025.edu.ro","www.cs.ubbcluj.ro","drive.google.com","profs.info.uaic.ro","admitere.uvt.ro"])
  for(const item of exercises.slice(141)){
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
