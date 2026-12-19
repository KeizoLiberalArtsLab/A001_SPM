// DOM adapter checks event wiring and state transitions; this is not browser QA.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as importer from '../dist/data-import.mjs';
import {translate, setLanguage} from '../dist/i18n.mjs';
const elements=new Map();
function el(id) {
  if(!elements.has(id))elements.set(id,{
    value:'',checked:false,hidden:false,events:{},style:{},
    addEventListener(t,fn){this.events[t]=fn;},scrollIntoView(){},querySelector(){return null;},
    querySelectorAll(s){return id==='group-controls'&&s==='select'?this.selects||[]:[];},
    set innerHTML(s){
      this.html=s;
      if(id==='group-controls')this.selects=[...s.matchAll(/<select[^>]*>(.*?)<\/select>/g)].map(m=>{
        const os=[...m[1].matchAll(/<option(.*?)>(.*?)<\/option>/g)];
        return {value:(os.find(o=>o[1].includes('selected'))||os[0])?.[2]||''};
      });
      if(['file-sheet','rename-from'].includes(id)){
        const os=[...s.matchAll(/<option value="([^"]*)"([^>]*)>/g)];
        this.value=(os.find(o=>o[2].includes('selected'))||os[0])?.[1]||'';
      }
    },get innerHTML(){return this.html||'';}
  });
  return elements.get(id);
}
const ctx=vm.createContext({...importer,translate,initializeLanguage:()=>({refresh(){}}),document:{getElementById:el,addEventListener(){}},setTimeout,clearTimeout,console,Blob,URL,ArrayBuffer,Uint8Array});
vm.runInContext(fs.readFileSync(new URL('../dist/vendor/xlsx.full.min.js',import.meta.url),'utf8'),ctx);
el('has-time').checked=true;el('test').value='welch';
vm.runInContext(fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,''),ctx);
let buffer;
if(process.env.APP_TEST_WORKBOOK){
  const b=fs.readFileSync(process.env.APP_TEST_WORKBOOK);buffer=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
}else{
  buffer=vm.runInContext(`
    const labels=['','','','','',...Array(6).fill('PIN'),...Array(3).fill('XXX'),...Array(6).fill('VASS')];
    const rows=[['source'],['signal'],['','Mean','Std Dev','Mean','Std Dev'],[],labels,
      ...Array.from({length:101},(_,i)=>[i+1,...Array.from({length:19},(_,c)=>i+c)])];
    const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(rows),'Data');
    XLSX.write(book,{type:'array',bookType:'xlsx'});
  `,ctx);
}
await el('data-file').events.change({target:{files:[{name:'example.xlsx',size:buffer.byteLength,arrayBuffer:async()=>buffer}],value:''}});
assert.equal(el('file-error').hidden,true,el('file-error').textContent);
assert.equal(el('header-row').value,'5');assert.equal(el('data-start').value,'6');
assert.equal(el('file-time-mode').value,'normalize');
assert.equal(vm.runInContext('imported.columns.filter(c=>c.included).length',ctx),15);
el('rename-from').value='PIN';el('rename-to').value='条件A';el('rename-group').onclick();
assert.equal(vm.runInContext('imported.columns.filter(c=>c.name==="条件A").length',ctx),6);
el('file-columns').events.change({target:{dataset:{useColumn:'11'},checked:false}});
el('apply-file').onclick();
assert.equal(vm.runInContext('trimMatrix().length',ctx),102);
assert.equal(vm.runInContext('trimMatrix()[0].length',ctx),15);
assert.equal(vm.runInContext('groups.join(",")',ctx),'条件A,XXX,VASS');
assert.equal(vm.runInContext('trimMatrix()[0].filter(v=>v==="XXX").length',ctx),2);
assert.equal(vm.runInContext('imported.rows[4][5]',ctx),'PIN');
console.log('Group workflow passed: row 5 detection, bulk rename, column exclusion, editable table and source preservation.');

function assertCleared() {
  assert.equal(vm.runInContext('imported',ctx),undefined);
  assert.equal(el('file-panel').hidden,true);
  assert.equal(el('file-error').hidden,true);
  assert.equal(el('file-status').textContent,'');
  assert.equal(el('file-preview').textContent,'');
  assert.equal(el('applied-file').textContent,'');
  assert.equal(el('apply-file').disabled,true);
  assert.equal(vm.runInContext('cells.every(row=>row.every(v=>v===""))',ctx),true);
  assert.equal(vm.runInContext('trimMatrix().length',ctx),0);
  assert.equal(vm.runInContext('groups.length',ctx),0);
  assert.equal(vm.runInContext('selected.length',ctx),0);
  for(const id of ['paste-text','rename-to','header-row','data-start','data-end'])assert.equal(el(id).value,'');
  assert.equal(el('has-time').checked,true);
}
el('clear').onclick();assertCleared();
for(const apply of [false,true]) {
  const csv=new TextEncoder().encode('Time,A,A,B,B\n0,1,2,3,4\n50,2,3,4,5\n100,3,4,5,6').buffer;
  const file={name:'example.csv',size:csv.byteLength,arrayBuffer:async()=>csv};
  await el('data-file').events.change({target:{files:[file],value:''}});
  assert.equal(el('file-panel').hidden,false);
  if(apply)el('apply-file').onclick();
  el('clear').onclick();assertCleared();
  // A read finishing after clear must not bring the file back.
  let finish;
  const pending=el('data-file').events.change({target:{files:[{...file,arrayBuffer:()=>new Promise(resolve=>{finish=resolve;})}],value:''}});
  el('clear').onclick();finish(csv);await pending;assertCleared();
}
console.log('Clear workflow passed: Excel, CSV preview/applied data, reload and pending read cancellation.');

// JSON metadata is applied together with the selected data, after preview.
const jsonSource={title:'Trunk (side bent)',graphdata:[
  {type:'Mean',name:'Trunk_Angle',Y_axis_label:'Angle (deg)',data:Array.from({length:101},(_,i)=>i+1)},
  {filename:'C0001.c3d',type:'LINK_MODEL_BASED',folder:'Original',name:'Trunk_Angle',Y_axis_label:'Angle (deg)',frames:101,data:Array.from({length:101},(_,i)=>i+1)},
  {filename:'D0023.c3d',type:'LINK_MODEL_BASED',folder:'Original',name:'Trunk_Angle',Y_axis_label:'Angle (deg)',frames:101,data:Array.from({length:101},(_,i)=>i+2)}]};
const jsonBuffer=new TextEncoder().encode(JSON.stringify(jsonSource)).buffer;
el('plot-title').value='Before';el('ylabel').value='Before';
await el('data-file').events.change({target:{files:[{name:'example.json',size:jsonBuffer.byteLength,arrayBuffer:async()=>jsonBuffer}],value:''}});
assert.equal(el('file-error').hidden,true,el('file-error').textContent);
assert.equal(el('sheet-field').hidden,true);assert.equal(el('encoding-field').hidden,true);
assert.equal(el('plot-title').value,'Before');assert.equal(el('ylabel').value,'Before');
assert.equal(vm.runInContext('imported.columns.filter(c=>c.included).length',ctx),2);
assert(el('file-columns').innerHTML.includes('D0023'));
el('apply-file').onclick();
assert.equal(el('plot-title').value,jsonSource.title);assert.equal(el('ylabel').value,'Angle (deg)');
assert.equal(vm.runInContext('trimMatrix().length',ctx),102);
assert.equal(vm.runInContext('trimMatrix()[0].length',ctx),3);
el('clear').onclick();assertCleared();
console.log('JSON workflow passed: preview, summary exclusion, source metadata, apply labels and clear.');

setLanguage('ja');el('sample').onclick();
const sampleValue=vm.runInContext('cells[1][1]',ctx);
assert.equal(vm.runInContext('cells[0][1]',ctx),'A群');
for(const [lang,time,group] of [['en','Time (%)','Group A'],['it','Tempo (%)','Gruppo A'],['ja','時間 (%)','A群']]) {
  setLanguage(lang);vm.runInContext('localizeSampleHeader()',ctx);
  assert.equal(vm.runInContext('cells[0][0]',ctx),time);
  assert.equal(vm.runInContext('cells[0][1]',ctx),group);
  assert.equal(vm.runInContext('cells[1][1]',ctx),sampleValue);
}
vm.runInContext("cells[0][1]='My group'",ctx);
setLanguage('en');vm.runInContext('localizeSampleHeader()',ctx);
assert.equal(vm.runInContext('cells[0][1]',ctx),'My group');
vm.runInContext("applyPaste('時間\\tA群\\tB群\\n0\\t1\\t2\\n1\\t2\\t3',0,0,true)",ctx);
const pasted=vm.runInContext('JSON.stringify(cells)',ctx);
setLanguage('it');vm.runInContext('localizeSampleHeader()',ctx);
assert.equal(vm.runInContext('JSON.stringify(cells)',ctx),pasted);
setLanguage('ja');
console.log('Sample language switching passed: Japanese, English, Italian, numeric preservation and custom/imported header protection.');

setLanguage('en');
await el('data-file').events.change({target:{files:[{name:'example.json',size:jsonBuffer.byteLength,arrayBuffer:async()=>jsonBuffer}],value:''}});
el('apply-file').onclick();
assert.equal(vm.runInContext('cells[0][0]',ctx),'Time');
vm.runInContext("cells[0][1]='User group'",ctx);
setLanguage('it');vm.runInContext('localizeSampleHeader()',ctx);
assert.equal(vm.runInContext('cells[0][0]',ctx),'Tempo');
assert.equal(vm.runInContext('cells[0][1]',ctx),'User group');
setLanguage('ja');vm.runInContext('localizeSampleHeader()',ctx);
assert.equal(vm.runInContext('cells[0][0]',ctx),'時間');
vm.runInContext("cells[0][0]='Custom time'",ctx);
setLanguage('en');vm.runInContext('localizeSampleHeader()',ctx);
assert.equal(vm.runInContext('cells[0][0]',ctx),'Custom time');
setLanguage('ja');
console.log('Imported A1 localization passed: Time, Tempo, 時間; user headers preserved.');

const originalStart=el('data-start').value,originalEnd=el('data-end').value;
el('header-row').value='4';el('header-row').events.change();
assert.equal(el('data-start').value,originalStart);
assert.equal(el('data-end').value,originalEnd);
assert(el('file-preview').innerHTML.includes('<tr class="group-header-row"><th>4</th>'));
assert(el('file-preview').innerHTML.includes(`<tr class="data-range-row"><th>${originalStart}</th>`));
el('header-row').value='5';el('header-row').events.change();
assert.equal(el('data-start').value,originalStart);
assert.equal(el('data-end').value,originalEnd);
console.log('Independent row settings passed: changing header row preserves data start/end and updates highlight.');

el('data-start').value='7';el('data-start').events.input();
assert.equal(el('data-end').value,'107');
assert.equal(el('header-row').value,'5');
el('apply-file').onclick();
assert.equal(el('file-error').hidden,false);
assert(el('file-error').textContent.includes('101'));
el('data-start').value='6';el('data-start').events.input();
assert.equal(el('data-end').value,'106');
el('apply-file').onclick();
assert.equal(el('file-error').hidden,true);
assert.equal(vm.runInContext('trimMatrix().length',ctx),102);
console.log('Fixed 101-point range passed: start/end linkage, independent header and insufficient-data rejection.');

const selectionBefore=vm.runInContext('JSON.stringify(imported.columns.map(c=>c.included))',ctx);
const summaryNameBefore=vm.runInContext('imported.columns[1].name',ctx);
for(const index of ['2','3'])el('file-columns').events.change({target:{dataset:{renameColumn:index},checked:true}});
assert.equal(el('rename-selected').disabled,false);
el('rename-to').value='Selected group';el('rename-selected').onclick();
assert.equal(vm.runInContext('imported.columns[2].name',ctx),'Selected group');
assert.equal(vm.runInContext('imported.columns[3].name',ctx),'Selected group');
assert.equal(vm.runInContext('imported.columns[1].name',ctx),summaryNameBefore);
assert.equal(vm.runInContext('JSON.stringify(imported.columns.map(c=>c.included))',ctx),selectionBefore);
assert.equal(el('rename-selected').disabled,true);
assert.equal(vm.runInContext('imported.rows[4][2]',ctx),'1');
console.log('Selected-column rename passed: multiple targets, other names, source data and analysis checkboxes preserved.');

setLanguage('ja');el('sample').onclick();
vm.runInContext("snapshot={groupNameSources:sampleGroupSources(trimMatrix(),['A群','B群','C群'])};result={groups:[{name:'A群'},{name:'B群'},{name:'C群'}]}",ctx);
for(const [lang,a,b,c] of [['en','Group A','Group B','Group C'],['it','Gruppo A','Gruppo B','Gruppo C'],['ja','A群','B群','C群']]){
 setLanguage(lang);
 assert.equal(vm.runInContext("resultGroupName('A群')",ctx),a);
 assert.equal(vm.runInContext("resultGroupName('B群')",ctx),b);
 assert.equal(vm.runInContext("resultGroupName('C群')",ctx),c);
 assert.equal(vm.runInContext("resultComparisonLabel({label:'A群 / C群'})",ctx),`${a} / ${c}`);
}
vm.runInContext("cells[0][1]='User group';snapshot={groupNameSources:sampleGroupSources(trimMatrix(),['User group'])}",ctx);
setLanguage('en');assert.equal(vm.runInContext("resultGroupName('User group')",ctx),'User group');
vm.runInContext("sampleHeader=undefined;snapshot={groupNameSources:sampleGroupSources(trimMatrix(),['A群'])}",ctx);
assert.equal(vm.runInContext("resultGroupName('A群')",ctx),'A群');
console.log('Result group localization passed: sample legends and comparisons follow language; custom/imported names stay intact.');
