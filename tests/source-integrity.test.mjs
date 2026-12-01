import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
let ts;
try { ts=require('typescript'); }
catch { const globalRoot=execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim(); ts=require(pathJoin(globalRoot,'typescript')); }
function pathJoin(...parts){return parts.join('/');}
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const files=[];
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
 if(item.isDirectory())walk(path.join(dir,item.name));
 else if(item.name.endsWith('.tsx')||item.name.endsWith('.ts'))files.push(path.join(dir,item.name));
}}
walk(path.join(root,'app'));walk(path.join(root,'components'));walk(path.join(root,'lib'));
test('all TSX/TS route and component sources parse in TypeScript',()=>{
 let issues=[];
 for(const f of files){const r=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}});
 issues.push(...(r.diagnostics||[]).filter(e=>e.category===ts.DiagnosticCategory.Error).map(e=>`${f}: ${ts.flattenDiagnosticMessageText(e.messageText,' ')}`));}
 assert.deepEqual(issues,[]);
 assert.ok(files.length>=20);
});
