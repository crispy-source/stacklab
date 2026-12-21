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
 if(!options||options.length<3||new Set(options).size!==options.length||options.some(o=>!o.trim())||!options.includes(answer)||e.validation!=="option")throw Error(id)
 }else if(options|| (format==="recall"?e.validation!=="none":!["integer","exact"].includes(e.validation)))throw Error(id)
 if(format==="output"&&!code||format==="fill"&&!code.includes("___")||e.validation==="integer"&&!/^-?\d+$/.test(answer))throw Error(id)
 if(accepts(e,answer)!==(format!=="recall")||accepts(e,"?"))throw Error(id)
 }
}
test("catalog unic, cu niveluri, formate și chei de răspuns valide",()=>{
 validate(exercises)
 expect(samples.map(pack=>pack.cards.length)).toEqual([86,10,35,10])
 expect(new Set(exercises.map(e=>e.topic)).size).toBe(33)
 expect(exercises.filter(e=>e.format==="recall")).toHaveLength(3)
 for(const e of exercises)for(const option of e.options??[])
   expect(accepts(e,option),e.id).toBe(option===e.answer)
 for(const [difficulty,n] of Object.entries({easy:48,medium:50,hard:40}))expect(exercises.filter(e=>e.difficulty===difficulty&&e.validation!=="none").length).toBe(n)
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
