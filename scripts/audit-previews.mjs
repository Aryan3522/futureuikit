// Run with Node 22.18+ from the project root. Add --local to check a running Next.js server.
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const base = "src/route-components";
const files = [base + "/PreviewRegistry.tsx", ...fs.readdirSync(base+"/previews").filter(f=>f.endsWith(".tsx")).map(f=>base+"/previews/"+f)];
const catalog = JSON.parse(fs.readFileSync("public/registry.json","utf8")).items;
const premium = JSON.parse(fs.readFileSync("src/lib/premium/release.json","utf8")).files;
const modules = new Map(), previews = new Map();
const read = file => fs.readFileSync(file,"utf8").replaceAll("\r\n","\n");
const parse = file => ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest,true);
const registry = JSON.parse(read("src/data/registryData.ts").split("registry: Registry = ")[1].trim().replace(/;$/,""));
for (const file of files) {
  const source = parse(file);
  const imports = new Map();
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const name = node.moduleSpecifier.text;
      const clause = node.importClause;
      if(clause?.name) imports.set(clause.name.text,name);
      for(const e of clause?.namedBindings?.elements ?? []) imports.set(e.name.text,name);
    }
    if (ts.isFunctionDeclaration(node)) modules.set(node.name.text,{node,file,imports});
    if (!ts.isVariableStatement(node)) continue;
    for(const d of node.declarationList.declarations) {
      if(!d.initializer) continue;
      modules.set(d.name.text,{node:d.initializer,file,imports});
      if(["PreviewRegistry","MigratedPreviews"].includes(d.name.text))
        for(const prop of d.initializer.properties ?? []) {
          if(!prop.name) continue;
          if(file===files[0] || !previews.has(prop.name.text)) previews.set(prop.name.text,ts.isIdentifier(prop.initializer)?prop.initializer.text:{node:prop.initializer,file,imports});
        }
    }
  }
}
function visit(node,fn){fn(node);ts.forEachChild(node,n=>visit(n,fn))}
function resolve(name) {return typeof name==="string"?modules.get(name):name}
const results=[];
for(const item of catalog) {
  const slug=item.name, name=path.basename(item.files[0].path,".tsx");
  const preview=resolve(previews.get(slug));
  const code=read("src/components/ui/"+name+".tsx").replace(/\/\*\*[\s\S]*?@registry-slug[\s\S]*?\*\//,"").trimStart().replace(/from\s*(['"])@\/icons\1/g,"from $1futureuikit/icons$1");
  const matches=registry[slug].files[0].content.replaceAll("\r\n","\n").trim()===code.trim();
  const tags=[];
  if(preview) visit(preview.node,n=>{
    if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)) {
      const tag=n.tagName.getText();
      if(preview.imports.get(tag)==="@/components/ui/"+name) tags.push(tag);
    }
  });
  results.push({slug,name,preview,tags,matches});
}

const { getProfile, exampleStyles, dimensions } = await import("../src/route-components/preview-engine/preview-presets.ts");
const errors=[];
for(const {slug,preview,tags,matches} of results) {
  if(!matches) errors.push(slug+" differs from the published component");
  if(!preview || !preview.node.getText().includes("PreviewContainer")) errors.push(slug+" is missing its preview shell");
  if(!tags.length && !(slug==="toast" && preview?.node.getText().includes("useToast()")
    && read("src/next/AppProviders.tsx").includes("<Toaster")
    && read("src/components/internal/toaster.tsx").includes('from "@/components/ui/toast"')))
    errors.push(slug+" has no link to its registry implementation");
}
for (const slug of Object.keys(premium)) {
  if (!resolve(previews.get(slug)) || registry[slug]) errors.push(slug+" invalid public demo mapping");
}
if(errors.length)throw new Error(errors.join("\n"));

const options = {jsx:ts.JsxEmit.ReactJSX,strict:true,skipLibCheck:true,baseUrl:".",paths:{"@/*":["src/*"]},moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,types:["react"]};
const program=ts.createProgram(files,options), checker=program.getTypeChecker();
const styles=["variant","color","theme","size","spacing","shape"];
for(const row of results){
 const {slug,name,preview,tags}=row;
 const source=program.getSourceFile(preview.file);
 const pos=n=>source.text.slice(0,n).replaceAll("\r\n","\n").length;
 const choices={},targets=[];
 visit(source,n=>{
  if(!(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)))return;
  if(pos(n.pos)<preview.node.pos||pos(n.end)>preview.node.end)return;const tag=n.tagName.getText(source);
  if(!tags.includes(tag))return;
  const sig=checker.getResolvedSignature(n);
  const param=sig?.parameters[0]; if(!param)return;
  const type=checker.getContextualType(n.attributes)??checker.getTypeOfSymbolAtLocation(param,n);
  const props={};
  for(const k of styles){
   const prop=type.getProperty(k); if(!prop) continue;
   const t=checker.getTypeOfSymbolAtLocation(prop,n);
   const values=t.types?.filter(x=>x.isStringLiteral()).map(x=>x.value);
   if(values?.length>1){props[k]=values;choices[k]??=values}
  }
  if(Object.keys(props).length)targets.push({tag,props,attributes:n.attributes.getText(source)});
 });
 Object.assign(row,{choices,targets});

}

for (const {slug,preview,targets} of results) {
  const profile=getProfile(slug);
  if(!profile){errors.push(slug+" missing profile"); continue;}
  for(const axis of profile.axes){
    const key=dimensions[axis].prop;
    const values=[0,1].map(i=>exampleStyles(profile.axes,i)[key]);
    if(profile.controls.includes(axis))values.push(...dimensions[axis].options);
    if(slug==="toast" && preview.node.getText().includes('previewStyles("color", "size", "spacing")'))continue;
    const wired=targets.filter(t=>t.attributes.match(/previewStyles\([^)]*\)/)?.[0].includes('"'+key+'"'));
    if(!wired.length)errors.push(slug+" missing example prop "+key);
    for(const {tag,props} of wired)if(!values.every(v=>props[key]?.includes(v)))errors.push(slug+" invalid "+tag+" "+key);
  }
}
if(errors.length)throw new Error(errors.join("\n"));
console.log(results.length+" public registry sources, preview mappings and example options verified");
console.log(Object.keys(premium).length+" private demo mappings checked separately");
if(process.argv.includes("--local")){
  const queue=[...catalog.map(i=>i.name),...Object.keys(premium),"icons"];
  const total=queue.length;
  async function checkRoutes(){
    while(queue.length){
      const slug=queue.shift();
      const res=await fetch("http://localhost:3000/components/"+encodeURIComponent(slug),{signal:AbortSignal.timeout(60000)});
      const html=await res.text();
      if(!res.ok || html.includes("data-dgst=") || !html.includes("Example presets") ||
        !["showcase","example","playground"].every(mode=>html.includes('data-preview-mode="'+mode+'"')))
        errors.push(slug+" incomplete rendered page ("+res.status+")");
    }
  }
  await Promise.all([checkRoutes(),checkRoutes(),checkRoutes()]);
  if(errors.length)throw new Error(errors.join("\n"));
  console.log(total+" rendered preview pages checked");
}
