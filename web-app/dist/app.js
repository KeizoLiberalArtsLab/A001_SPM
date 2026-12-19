import {initializeLanguage, translate} from './i18n.mjs?v=20261219-result-groups';
import {makeAxis, tickLabel} from './plot-axis.mjs';
import {FILE_LIMIT, decodeCSV, parseCSV, readWorksheet, suggestHeaderRow, describeColumns, prepareColumnTable, extractTrialId, parseVisual3DJSON} from './data-import.mjs?v=20261216-json';
const $ = id => document.getElementById(id);
const localization = initializeLanguage();
const colors = ['#2270c7', '#e07844', '#149489', '#a467b5', '#b39322', '#507c95'];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const expandedEffectPlots = new Set();
let cells = [], groups = [], selected = [], engine, result, snapshot, busy = false;
let changeTimer;
let sampleHeader;
let plotSettings = {};
let plotCounter = 0;
let monochrome = false;
let highlight = true;
let imported, previewPage=0, fileSequence=0;
const maxRows = 2002, maxCols = 201;

function fileError(message) {$('file-error').textContent=message;$('file-error').hidden=false;}
function previewFile() {
  if(!imported?.rows)return;
  const rows=imported.rows, width=rows[0].length, start=previewPage*50, end=Math.min(start+50,rows.length);
  $('file-preview').style.width=`${46+width*(220*2/3)}px`;
  $('file-preview').innerHTML='<thead><tr><th>行</th>'+rows[0].map((_,c)=>`<th>${colName(c)}</th>`).join('')+'</tr></thead><tbody>'+rows.slice(start,end).map((r,i)=>`<tr class="${start+i===0||start+i===2?'source-path-row ':''}${start+i+1===Number($('header-row').value)?'group-header-row':start+i+1>=Number($('data-start').value)&&start+i+1<=Number($('data-end').value)?'data-range-row':''}"><th>${start+i+1}</th>${r.map(v=>`<td title="${esc(v)}">${esc(v)}</td>`).join('')}</tr>`).join('')+'</tbody>';
  $('preview-shape').textContent=`${rows.length}行 × ${width}列`;
  $('preview-page').textContent=`${start+1}〜${end}行 / 全${rows.length}行`;
  $('preview-prev').disabled=previewPage===0;$('preview-next').disabled=end>=rows.length;
}
function setImportedRows(parsed) {
  imported.rows=parsed.rows;previewPage=0;
  const header=parsed.header??suggestHeaderRow(parsed.rows);
  $('header-row').value=String(header);$('data-start').value=String(header+1);$('data-end').value=String(header+101);
  const visual3d=header===5 && /^(?:ITEM)?$/i.test(parsed.rows[4]?.[0]?.trim()||'') && parsed.rows[2]?.some(v=>/^(mean|std dev)$/i.test(v));
  $('file-time-mode').value=parsed.timeMode??(visual3d?'normalize':'source');
  ['header-row','data-start','data-end'].forEach(id=>$(id).max=String(parsed.rows.length));
  $('formula-note').hidden=!parsed.formulas;$('apply-file').disabled=false;$('applied-file').textContent='';
  resetImportedColumns();previewFile();
}
function resetImportedColumns() {
  try {
    imported.columns=describeColumns(imported.rows,Number($('header-row').value),$('file-time-mode').value);
    $('layout-note').textContent=`グループ名: ${$('header-row').value}行目 / データ開始: ${$('data-start').value}行目。プレビューで確認し、必要なら変更してください。`;
    $('column-edit-status').textContent='';renderImportedColumns();$('apply-file').disabled=false;
  }catch(error){$('apply-file').disabled=true;fileError(error.message||String(error));}
}
function renderImportedColumns() {
  const hasTime=$('file-time-mode').value!=='none';
  $('file-columns').innerHTML=imported.columns.map(c=>{
    const time=hasTime&&c.index===0;
    return `<tr><td>${time?'時間・行番号':`<input type="checkbox" data-use-column="${c.index}" aria-label="${colName(c.index)}列を解析に使用" ${c.included?'checked':''}>`}</td><td>${colName(c.index)}</td><td class="source-first-row" data-user-content>${esc(extractTrialId(imported.rows[0]?.[c.index]))}</td><td class="source-second-row" data-user-content>${esc(imported.rows[1]?.[c.index]??'')}</td><td class="source-group-name"${c.original?' data-user-content':''}>${esc(c.original||'（空欄）')}</td><td>${time?'横軸に使用':`<span class="rename-column-cell"><input type="checkbox" data-rename-column="${c.index}" aria-label="${colName(c.index)}列を一括変更の対象に選択" ${c.renameSelected?'checked':''}><input type="text" data-column-name="${c.index}" aria-label="${colName(c.index)}列のグループ名" value="${esc(c.name)}" placeholder="グループ名を入力"></span>`}</td></tr>`;
  }).join('');
  updateImportedSummary();
}
function updateImportedSummary() {
  const chosen=imported.columns.filter(c=>c.included&&!(c.index===0&&$('file-time-mode').value!=='none'));
  const counts=new Map();chosen.forEach(c=>{const name=c.name.trim();counts.set(name,(counts.get(name)||0)+1);});
  $('import-group-summary').innerHTML=[...counts].map(([name,n])=>`<span class="chip"><span${name?' data-user-content':''}>${esc(name||'（グループ名未入力）')}</span> · <span>${n}列</span></span>`).join('')||'<span class="muted">解析する波形列が選択されていません。</span>';
  const previous=$('rename-from').value;
  const names=[...new Set(imported.columns.filter(c=>!(c.index===0&&$('file-time-mode').value!=='none')).map(c=>c.name.trim()).filter(Boolean))];
  $('rename-from').innerHTML=names.map(n=>`<option value="${esc(n)}" ${n===previous?'selected':''}>${esc(n)}</option>`).join('');
  $('rename-selected').disabled=!imported.columns.some(c=>c.renameSelected&&!(c.index===0&&$('file-time-mode').value!=='none'));
  $('rename-group').disabled=!names.length;$('applied-file').textContent='';
}
$('file-columns').addEventListener('input',e=>{
  const index=e.target.dataset.columnName;if(index===undefined||!imported?.columns)return;
  imported.columns[Number(index)].name=e.target.value;updateImportedSummary();
});
$('file-columns').addEventListener('change',e=>{
  const renameIndex=e.target.dataset.renameColumn;
  if(renameIndex!==undefined&&imported?.columns){imported.columns[Number(renameIndex)].renameSelected=e.target.checked;updateImportedSummary();return;}
  const index=e.target.dataset.useColumn;if(index===undefined||!imported?.columns)return;
  imported.columns[Number(index)].included=e.target.checked;updateImportedSummary();
});
$('rename-selected').onclick=()=>{
  if(!imported?.columns)return;
  const to=$('rename-to').value.trim();
  if(!to){fileError('新しいグループ名を入力してください。');return;}
  const chosen=imported.columns.filter(c=>c.renameSelected&&!(c.index===0&&$('file-time-mode').value!=='none'));
  if(!chosen.length)return;
  chosen.forEach(c=>{c.name=to;c.renameSelected=false;});
  $('file-error').hidden=true;renderImportedColumns();$('rename-to').value='';
  $('column-edit-status').textContent=`選択した${chosen.length}列を「${to}」に変更しました。「解析用の表に反映」で適用してください。`;
};
$('rename-group').onclick=()=>{
  if(!imported?.columns)return;
  const from=$('rename-from').value,to=$('rename-to').value.trim();
  if(!to){fileError('新しいグループ名を入力してください。');return;}
  let count=0;imported.columns.forEach(c=>{if(c.name.trim()===from&&!(c.index===0&&$('file-time-mode').value!=='none')){c.name=to;count++;}});
  $('file-error').hidden=true;renderImportedColumns();$('rename-to').value='';
  $('column-edit-status').textContent=`${from} の${count}列を「${to}」に変更しました。「解析用の表に反映」で適用してください。`;
};
$('file-time-mode').addEventListener('change',()=>{
  if(!imported?.columns)return;
  imported.columns[0].included=$('file-time-mode').value==='none' && imported.columns[0].name.trim()!=='';
  renderImportedColumns();
});
function reparseFile() {
  if(!imported)return;
  $('file-error').hidden=true;$('apply-file').disabled=true;$('applied-file').textContent='';
  imported.rows=undefined;$('file-preview').innerHTML='';$('preview-shape').textContent='';$('preview-page').textContent='';
  $('preview-prev').disabled=true;$('preview-next').disabled=true;
  try {
    if(imported.json){setImportedRows(imported.parsed);$('file-status').textContent=`${imported.name} · JSON`;}
    else if(imported.csv){
      const decoded=decodeCSV(imported.buffer,$('file-encoding').value);
      const parsed=parseCSV(decoded.text,$('file-delimiter').value);setImportedRows(parsed);
      $('file-status').textContent=`${imported.name} · ${decoded.encoding} · ${parsed.delimiter==='\t'?'タブ':parsed.delimiter===';'?'セミコロン':'カンマ'}区切り`;
    }else{setImportedRows(readWorksheet(globalThis.XLSX,imported.book,$('file-sheet').value));$('file-status').textContent=`${imported.name} · ${$('file-sheet').value}`;}
  }catch(error){fileError(error.message||String(error));}
}
$('data-file').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  $('selected-file-name').textContent=file.name;$('selected-file-name').hidden=false;$('file-empty').hidden=true;
  const sequence=++fileSequence;
  $('file-panel').hidden=true;$('file-error').hidden=true;$('file-status').textContent='ファイルを読み込んでいます…';imported=undefined;
  try {
    if(!/\.(xlsx|xls|csv|tsv|txt|json)$/i.test(file.name))throw new Error('Excel（.xlsx / .xls）またはCSV・TSV・TXT・JSONを選んでください。');
    if(file.size>FILE_LIMIT)throw new Error('20 MB以下のファイルを選んでください。');
    const buffer=await file.arrayBuffer();if(sequence!==fileSequence)return;
    const csv=/\.(csv|tsv|txt)$/i.test(file.name);
    const json=/\.json$/i.test(file.name);
    if(json){imported={name:file.name,json:true,parsed:parseVisual3DJSON(decodeCSV(buffer).text)};}
    else if(csv){imported={name:file.name,buffer,csv:true};$('file-encoding').value='auto';$('file-delimiter').value=/\.tsv$/i.test(file.name)?'tab':'auto';}
    else {
      if(!globalThis.XLSX)throw new Error('Excel読み込み機能を起動できませんでした。ページを再読み込みしてください。');
      const bytes=new Uint8Array(buffer);
      if(!((bytes[0]===0x50&&bytes[1]===0x4b)||(bytes[0]===0xd0&&bytes[1]===0xcf)))throw new Error('Excel形式を確認できません。Excelで.xlsx形式に保存し直してください。');
      const book=globalThis.XLSX.read(buffer,{type:'array',cellFormula:true,cellHTML:false,cellText:true});
      if(!book.SheetNames.length)throw new Error('シートがありません。');
      imported={name:file.name,book,csv:false};
      $('file-sheet').innerHTML=book.SheetNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
    }
    $('sheet-field').hidden=csv||json;$('encoding-field').hidden=!csv;$('delimiter-field').hidden=!csv;$('file-panel').hidden=false;reparseFile();
  }catch(error){if(sequence===fileSequence){$('file-status').textContent='';fileError(error.message||String(error));}}
  finally {if(sequence===fileSequence)e.target.value='';}
});
['file-sheet','file-encoding','file-delimiter'].forEach(id=>$(id).addEventListener('change',reparseFile));
$('preview-prev').onclick=()=>{if(previewPage>0){previewPage--;previewFile();}};
$('preview-next').onclick=()=>{if(imported?.rows&&(previewPage+1)*50<imported.rows.length){previewPage++;previewFile();}};
$('header-row').addEventListener('change',()=>{
  if(imported?.rows){$('file-error').hidden=true;resetImportedColumns();previewFile();}
});
function updateDataEnd() {
  const start=Number($('data-start').value);
  $('data-end').value=Number.isInteger(start)&&start>=2?String(start+100):'';
  if(imported?.rows){
    $('layout-note').textContent=`グループ名: ${$('header-row').value}行目 / データ開始: ${$('data-start').value}行目。プレビューで確認し、必要なら変更してください。`;
    previewFile();
  }
}
$('data-start').addEventListener('input',updateDataEnd);
$('data-start').addEventListener('change',updateDataEnd);
$('apply-file').onclick=()=>{
  if(!imported?.rows)return;
  try{
    updateDataEnd();
    if(Number($('data-end').value)>imported.rows.length)throw new Error('開始行から101ポイント分のデータがありません。データ開始行を確認してください。');
    const table=prepareColumnTable(imported.rows,Number($('header-row').value),Number($('data-start').value),Number($('data-end').value),imported.columns,$('file-time-mode').value);
    invalidate();clearTimeout(changeTimer);$('error').hidden=true;$('file-error').hidden=true;selected=[];
    $('has-time').checked=true;
    $('xlabel').value='time (%)';
    if(imported.json){
      $('plot-title').value=imported.parsed.title;
      const labels=[...new Set(imported.columns.filter(c=>c.included&&c.index!==0).map(c=>imported.parsed.yLabels[c.index]).filter(Boolean))];
      $('ylabel').value=labels.join(' / ');
    }else if(!imported.csv)$('plot-title').value=$('file-sheet').value;
    const width=table[0].length;cells=Array.from({length:Math.max(8,table.length)},(_,r)=>Array.from({length:Math.max(7,width)},(_,c)=>table[r]?.[c]??''));
    cells[0][0]=translate('時間');
    sampleHeader={row:cells[0],sources:cells[0].map((_,index)=>index===0?'時間':null),outputs:[...cells[0]]};
    renderGrid();$('applied-file').textContent=`${imported.name} の選択範囲を反映しました。`;
    $('status').textContent='読み込んだデータを下の表で確認し、解析設定を選んでください。';
    $('grid-wrap').scrollIntoView({behavior:'smooth',block:'center'});
  }catch(error){fileError(error.message||String(error));}
};

function makeSampleHeader(sources) {
  const row=sources.map(value=>translate(value));
  sampleHeader={row,sources,outputs:[...row]};
  return row;
}
function localizeSampleHeader() {
  if(!sampleHeader || cells[0]!==sampleHeader.row)return;
  const renamed=new Map();
  sampleHeader.sources.forEach((source,index)=>{
    if(source===null || cells[0][index]!==sampleHeader.outputs[index])return;
    const value=translate(source);
    renamed.set(sampleHeader.outputs[index],value);
    cells[0][index]=value;sampleHeader.outputs[index]=value;
  });
  selected=selected.map(value=>renamed.get(value)??value);
  renderGrid();
}
function sampleGroupSources(matrix, names) {
  if(!sampleHeader || cells[0]!==sampleHeader.row)return {};
  const sources=Object.create(null);
  for(const name of names){
    const indices=matrix[0].map((v,i)=>v===name?i:-1).filter(i=>i>=Number($('has-time').checked));
    const source=sampleHeader.sources[indices[0]];
    if(source && indices.every(i=>sampleHeader.sources[i]===source && cells[0][i]===sampleHeader.outputs[i]))sources[name]=source;
  }
  return sources;
}
function resultGroupName(name) {
  const sources=snapshot?.groupNameSources;
  const source=sources && Object.hasOwn(sources,name)?sources[name]:null;
  return source?translate(source):name;
}
function resultComparisonLabel(test) {
  for(const a of result.groups)for(const b of result.groups){
    if(a!==b && test.label===`${a.name} / ${b.name}`)return `${resultGroupName(a.name)} / ${resultGroupName(b.name)}`;
  }
  return test.label;
}
function initialCells() {
  const a = Array.from({length:102}, () => Array(7).fill(''));
  a[0] = makeSampleHeader(['時間 (%)','A群','A群','A群','B群','B群','B群']);
  for (let i=1; i<a.length; i++) a[i][0] = String(i-1);
  return a;
}
function colName(c) {let n=c+1,s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;}
function renderGrid(focus) {
  let html = '<thead><tr><th aria-hidden="true"></th>' + cells[0].map((_,c)=>`<th scope="col">${colName(c)}</th>`).join('') + '</tr></thead><tbody>';
  cells.forEach((row,r) => {
    html += `<tr${r===0?' class="header-row"':''}><td class="row-num">${r+1}</td>`;
    row.forEach((v,c) => {html += `<td><input data-r="${r}" data-c="${c}" aria-label="${colName(c)}${r+1}" value="${esc(v)}" spellcheck="false" autocomplete="off"></td>`;});
    html += '</tr>';
  });
  $('grid').innerHTML = html + '</tbody>';
  if(focus) $('grid').querySelector(`[data-r="${focus[0]}"][data-c="${focus[1]}"]`)?.focus();
  refreshGroups();
}
function trimMatrix() {
  let lastRow = -1, lastCol = -1;
  cells.forEach((row,r)=>row.forEach((v,c)=>{if(String(v).trim()){lastRow=Math.max(lastRow,r);lastCol=Math.max(lastCol,c);}}));
  return lastRow < 0 ? [] : cells.slice(0,lastRow+1).map(row=>row.slice(0,lastCol+1).map(v=>String(v).trim()));
}
function refreshGroups() {
  const offset = $('has-time').checked?1:0;
  const matrix = trimMatrix();
  const headers = (matrix[0] || []).slice(offset).filter(Boolean);
  groups = [...new Set(headers)];
  const old = selected.filter(g=>groups.includes(g));
  selected = old.length ? old : groups.slice(0,$('test').value==='anova'?groups.length:2);
  $('shape').textContent = `${headers.length} 波形列 / ${Math.max(0,matrix.length-1)} 時点`;
  $('group-summary').innerHTML = groups.map((g,i)=>`<span class="chip" style="border-left:3px solid ${colors[i%colors.length]}"><span data-user-content>${esc(g)}</span> · <span>${headers.filter(h=>h===g).length}列</span></span>`).join('');
  renderGroupControls();
}
function renderGroupControls() {
  const anova = $('test').value==='anova';
  if(anova) {
    $('group-controls').innerHTML = groups.map(g=>`<label class="check"><input type="checkbox" data-group="${esc(g)}" ${selected.includes(g)?'checked':''}><span data-user-content>${esc(g)}</span></label>`).join('') || '<p class="muted">グループ名を入力してください。</p>';
  } else {
    $('group-controls').innerHTML = [0,1].map(i=>`<label>グループ ${i+1}<select data-selection="${i}" aria-label="グループ ${i+1}">${groups.map(g=>`<option ${g===selected[i]?'selected':''}>${esc(g)}</option>`).join('')}</select></label>`).join('');
    if(groups.length) selected = [...$('group-controls').querySelectorAll('select')].map(s=>s.value);
  }
}
function invalidate() {
  if(busy) stopEngine();
  if(result) {
    result = undefined; snapshot = undefined;
    $('result-content').hidden=true; $('empty-result').hidden=false;
    $('result-tag').textContent='再解析が必要'; $('result-tag').className='tag';
    $('status').textContent='データまたは設定を変更しました。解析を再実行してください。';
  }
  $('paired-confirm').checked=false;
}
function showError(message) {$('error').textContent=message;$('error').hidden=false;}
function applyPaste(text, row=0, col=0, replace=false) {
  // Excel's clipboard is tab separated. Strip quoted multiline cells explicitly.
  const lines = text.replace(/\r\n?/g,'\n').replace(/\n+$/,'').split('\n');
  const incoming = lines.map(line=>line.split('\t').map(v=>v.trim()));
  const width = Math.max(...incoming.map(r=>r.length));
  if(row+incoming.length>maxRows || col+width>maxCols) {showError('入力できる上限は2001時点・200波形列（時間列込み201列）です。');return;}
  invalidate();$('error').hidden=true;
  if(replace) cells=Array.from({length:Math.max(8,incoming.length)},()=>Array(Math.max(7,width)).fill(''));
  const rows = Math.max(cells.length,row+incoming.length), cols = Math.max(cells[0].length,col+width);
  while(cells.length<rows) cells.push(Array(cells[0].length).fill(''));
  cells.forEach(r=>{while(r.length<cols)r.push('');});
  incoming.forEach((r,i)=>r.forEach((v,j)=>{cells[row+i][col+j]=v;}));
  renderGrid([row,col]);
}
function sample() {
  invalidate();$('error').hidden=true;
  // Deterministic smooth, independent synthetic observations; no real participants.
  let seed=415;
  const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const params=Array.from({length:24},()=>Array.from({length:6},()=>rand()*2-1));
  cells=[makeSampleHeader(['時間 (%)',...Array(8).fill('A群'),...Array(8).fill('B群'),...Array(8).fill('C群')])];
  for(let x=0;x<=100;x++) cells.push([String(x),...params.map((p,j)=>{
    const base=30+12*Math.sin(x/100*Math.PI*1.5);
    const bump=Math.exp(-(((x-55)/17)**2))*Math.floor(j/8)*5;
    const noise=p.reduce((sum,v,k)=>sum+v*Math.sin(x/100*Math.PI*(k+1)+k),0)*1.5+p[0]*3;
    return (base+bump+noise).toFixed(4);
  })]);
  $('has-time').checked=true;selected=[];renderGrid();$('status').textContent='サンプルは動作確認用の合成データです。検定方法を選んで解析できます。';
}
function setBusy(value) {
  busy=value;$('run').disabled=value;$('cancel').hidden=!value;
  $('run').textContent=value?'解析を実行しています…':'SPM解析を実行';
}
function stopEngine() {engine?.terminate();engine=undefined;setBusy(false);$('status').textContent='解析を中止しました。';}
function testChanged() {
  invalidate(); const kind=$('test').value;
  $('pairing').hidden=kind!=='paired';$('posthoc-wrap').hidden=kind!=='anova';
  const notes={paired:'同じ被験者の2条件を比較します。両側検定です。',welch:'独立した2群を比較します。等分散を仮定しない両側検定です。',student:'独立した2群を比較します。等分散を仮定する両側検定です。',anova:'独立した3群以上を比較します。反復測定ANOVAには対応していません。'};
  $('test-note').textContent=notes[kind];selected=kind==='anova'?[...groups]:groups.slice(0,2);renderGroupControls();
}
$('grid').addEventListener('input', e=> {
  if(!e.target.matches('input'))return;
  if(+e.target.dataset.r===0 && cells[0]===sampleHeader?.row)sampleHeader.sources[+e.target.dataset.c]=null;
  cells[+e.target.dataset.r][+e.target.dataset.c]=e.target.value;invalidate();clearTimeout(changeTimer);changeTimer=setTimeout(refreshGroups,250);
});
$('grid').addEventListener('paste', e=> {
  if(!e.target.matches('input'))return;
  const text=e.clipboardData.getData('text/plain');
  if(!text.includes('\t')&&!text.includes('\n'))return;
  const r=+e.target.dataset.r,c=+e.target.dataset.c;
  e.preventDefault();applyPaste(text,r,c,r===0&&c===0);
});
$('grid').addEventListener('keydown', e=> {
  if(!e.target.matches('input'))return;
  let r=+e.target.dataset.r,c=+e.target.dataset.c;
  if(e.key==='Enter'){r+=e.shiftKey?-1:1;}else if(e.key==='Tab'){c+=e.shiftKey?-1:1;if(c>=cells[0].length){c=0;r++;}if(c<0){c=cells[0].length-1;r--;}}else return;
  if(r>=0 && r<cells.length && c>=0 && c<cells[0].length){e.preventDefault();$('grid').querySelector(`[data-r="${r}"][data-c="${c}"]`).focus();}
});
$('group-controls').addEventListener('change', ()=> {
  invalidate();selected=$('test').value==='anova'?[...$('group-controls').querySelectorAll('input:checked')].map(x=>x.dataset.group):[...$('group-controls').querySelectorAll('select')].map(x=>x.value);
});
$('sample').onclick=sample;$('sample-second').onclick=sample;
$('clear').onclick=()=>{
  invalidate();clearTimeout(changeTimer);
  // Discard pending reads too, so a late file load cannot restore the preview.
  fileSequence++;imported=undefined;previewPage=0;
  $('data-file').value='';$('selected-file-name').textContent='';$('selected-file-name').hidden=true;$('file-empty').hidden=false;$('file-panel').hidden=true;$('file-error').hidden=true;
  ['file-status','file-preview','file-columns','import-group-summary','applied-file','preview-shape','preview-page','column-edit-status','layout-note'].forEach(id=>$(id).textContent='');
  ['file-sheet','rename-from'].forEach(id=>$(id).innerHTML='');
  $('rename-to').value='';$('apply-file').disabled=true;
  ['header-row','data-start','data-end'].forEach(id=>{$(id).value='';$(id).max='';});
  $('file-encoding').value='auto';$('file-delimiter').value='auto';$('file-time-mode').value='source';
  $('formula-note').hidden=true;
  $('preview-prev').disabled=true;$('preview-next').disabled=true;
  $('paste-text').value='';$('has-time').checked=true;
  cells=Array.from({length:102},()=>Array(7).fill(''));selected=[];$('error').hidden=true;renderGrid();
  $('status').textContent='データ入力をすべてクリアしました。';
};
$('add-column').onclick=()=>{if(cells[0].length>=maxCols)return;invalidate();cells.forEach(r=>r.push(''));renderGrid([0,cells[0].length-1]);};
$('add-rows').onclick=()=>{invalidate();for(let i=0;i<20&&cells.length<maxRows;i++)cells.push(Array(cells[0].length).fill(''));renderGrid([cells.length-20,0]);};
$('apply-paste').onclick=()=>applyPaste($('paste-text').value,0,0,true);
$('has-time').onchange=()=>{invalidate();refreshGroups();};$('test').onchange=testChanged;
['alpha','posthoc'].forEach(id=>$(id).addEventListener('change',invalidate));
$('apply-plot-labels').onclick=()=>{if(result){snapshot.title=$('plot-title').value;snapshot.xlabel=$('xlabel').value;snapshot.ylabel=$('ylabel').value;renderResults();}};
$('spm-version').onchange=()=>{
  const pairedConfirmed=$('paired-confirm').checked;
  const hadRun=busy || Boolean(result) || Boolean(snapshot);
  invalidate();
  engine?.terminate();engine=undefined;snapshot=undefined;
  $('paired-confirm').checked=pairedConfirmed;
  $('error').hidden=true;
  if(hadRun){
    $('result-content').hidden=true;$('empty-result').hidden=false;
    $('result-tag').textContent='再解析が必要';$('result-tag').className='tag';
    $('status').textContent='データまたは設定を変更しました。解析を再実行してください。';
  }
};
$('cancel').onclick=stopEngine;
$('run').onclick=()=> {
  clearTimeout(changeTimer);refreshGroups();$('error').hidden=true;
  const matrix=trimMatrix(),test=$('test').value;
  if(matrix.length<4){showError('グループ名と3時点以上の波形データを入力してください。');return;}
  if((test==='anova'&&selected.length<3)||(test!=='anova'&&(selected.length!==2||selected[0]===selected[1]))){showError('t検定では異なる2群、ANOVAでは3群以上を選んでください。');return;}
  if(test==='paired'&&!$('paired-confirm').checked){showError('両群が同じ被験者順に並んでいることを確認し、チェックを入れてください。');return;}
  const payload={spm1dVersion:$('spm-version').value,cells:matrix,hasTime:$('has-time').checked,test,groups:[...selected],alpha:+$('alpha').value,pairedConfirmed:$('paired-confirm').checked,posthoc:$('posthoc').checked};
  snapshot={payload,groupNameSources:sampleGroupSources(matrix,selected),title:$('plot-title').value,xlabel:$('xlabel').value,ylabel:$('ylabel').value,at:new Date().toISOString()};
  expandedEffectPlots.clear();
  plotSettings={};result=undefined;$('result-content').hidden=true;$('empty-result').hidden=true;$('result-tag').textContent='解析中';setBusy(true);
  if(!engine){
    const worker=engine=new Worker('./worker.js?v=20261219-result-groups');
    worker.onmessage=({data})=>{
      if(engine!==worker) return;
      if(data.type==='status')$('status').textContent=data.text;
      else if(data.type==='error'){engine.terminate();engine=undefined;setBusy(false);$('status').textContent='解析を完了できませんでした。';$('result-tag').textContent='要確認';showError(data.text.split('\n').filter(Boolean).slice(-3).join('\n'));}
      else if(data.type==='result'){setBusy(false);result=data.result;$('status').textContent='';renderResults();}
    };
    worker.onerror=()=>{if(engine!==worker) return;stopEngine();$('result-tag').textContent='要確認';showError('解析エンジンを起動できませんでした。インターネット接続を確認して再実行してください。');};
  }
  engine.postMessage(payload);
};

function download(name, content, type='text/plain;charset=utf-8') {
  const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function num(v,digits=3){return Number(v).toLocaleString('en-US',{maximumFractionDigits:digits});}
function pLabel(p){return p<.001?'< 0.001':num(p,4);}
function chartSVG({series, lower=[], upper=[], threshold, clusters=[], title, ylabel, twoTailed=false, adjusted=false}) {
  const plotId=plotCounter++, settings=plotSettings[plotId]||{};
  const mono=typeof monochrome!=='undefined' && monochrome;
  const dashes=['','10 5','2 5','10 4 2 4','16 5','10 4 2 4 2 4'];
  const lineStyle=i=>`stroke="${mono?'#111111':series[i].color}" stroke-dasharray="${mono?dashes[i%dashes.length]:''}" stroke-linecap="round"`;
  const significant=clusters.filter(c=>c.significant);
  const annotationHeight=significant.length*26;
  const named=series.filter(s=>s.name),legendRows=Math.ceil(named.length/4);
  const w=820,h=370+legendRows*22+annotationHeight,p={l:78,r:24,t:52+legendRows*22+annotationHeight,b:65}, x=result.x;
  const all=series.flatMap(s=>s.values).concat(...lower,...upper,threshold===undefined?[]:[threshold,...(twoTailed?[-threshold]:[])]);
  const axis=makeAxis(all,settings),lo=axis.min,hi=axis.max;
  const axisTicks=axis.ticks;
  const X=v=>p.l+v/100*(w-p.l-p.r),Y=v=>h-p.b-(v-lo)/(hi-lo)*(h-p.t-p.b);
  const path=values=>values.map((v,i)=>`${i?'L':'M'}${X(x[i]).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');
  let s=`<svg class="plot" xmlns="http://www.w3.org/2000/svg" data-plot-id="${plotId}" data-data-min="${all.reduce((a,b)=>Math.min(a,b),Infinity)}" data-data-max="${all.reduce((a,b)=>Math.max(a,b),-Infinity)}" data-axis-min="${lo}" data-axis-max="${hi}" data-axis-step="${axis.step}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><rect width="${w}" height="${h}" fill="white"/><g font-family="sans-serif" font-size="14" fill="#526980"><text x="${p.l}" y="22" font-size="16" font-weight="600" fill="#192c40">${esc(title.length>70?title.slice(0,67)+'…':title)}</text>`;
  named.forEach((srs,i)=>{const lx=p.l+(i%4)*180,ly=45+Math.floor(i/4)*22;s+=`<path d="M${lx} ${ly-4}h30" ${lineStyle(series.indexOf(srs))} stroke-width="3"/><text x="${lx+38}" y="${ly}">${esc(srs.name.length>18?srs.name.slice(0,17)+'…':srs.name)}</text>`;});
  for(const yv of axisTicks)s+=`<path d="M${p.l} ${Y(yv)}H${w-p.r}" stroke="${yv===0?'#9aabbc':'#e7edf4'}"/><text x="${p.l-12}" y="${Y(yv)+5}" text-anchor="end">${esc(tickLabel(yv))}</text>`;
  for(let i=0;i<=5;i++){const xv=100*i/5;s+=`<text x="${X(xv)}" y="${h-p.b+26}" text-anchor="middle">${esc(num(xv,2))}</text>`;}
  s+=`<svg x="${p.l}" y="${p.t}" width="${w-p.l-p.r}" height="${h-p.t-p.b}" viewBox="${p.l} ${p.t} ${w-p.l-p.r} ${h-p.t-p.b}" overflow="hidden">`;
  if(typeof highlight==='undefined' || highlight) significant.forEach(c=>{s+=`<rect class="significance-highlight" x="${X(c.start)}" y="${p.t}" width="${Math.max(.5,X(c.end)-X(c.start))}" height="${h-p.b-p.t}" fill="${mono?'#999999':'#efc44c'}" fill-opacity=".23"/>`;});
  lower.forEach((v,j)=>{const points=v.map((a,i)=>`${X(x[i])},${Y(a)}`).concat(upper[j].map((a,i)=>`${X(x[i])},${Y(a)}`).reverse()).join(' ');s+=`<polygon points="${points}" fill="${mono?'#777777':series[j].color}" fill-opacity=".13"/>`;});
  if(threshold!==undefined){for(const z of [threshold,...(twoTailed?[-threshold]:[])])s+=`<path d="M${p.l} ${Y(z)}H${w-p.r}" stroke="#c25757" stroke-width="1.5" stroke-dasharray="6 4"/>`;s+=`<text x="${w-p.r}" y="42" text-anchor="end" fill="#a44747">${twoTailed?'t':'F'}* = ${num(threshold)}</text>`;}
  series.forEach((t,i)=>{s+=`<path d="${path(t.values)}" fill="none" ${lineStyle(i)} stroke-width="2.5"/>`;});
  s+='</svg>';
  significant.forEach((c,i)=>{
    const a=X(c.start),b=X(c.end),y=52+legendRows*22+i*26+16;
    const pv=adjusted?c.pAdjusted:c.p;
    const label=pv<.01?'**':pv<.05?'*':`p = ${num(pv,4)}`;
    s+=`<g class="significance-range" data-p="${pv}"><title>${esc(`${c.start}–${c.end}: ${adjusted?'Bonferroni-adjusted cluster ':'cluster '}p = ${pv}`)}</title><path d="M${a} ${y-4}V${y+4}M${a} ${y}H${b}M${b} ${y-4}V${y+4}" fill="none" stroke="#111111" stroke-width="1.5"/><text x="${(a+b)/2}" y="${y-7}" text-anchor="middle" fill="#111111">${esc(label)}</text></g>`;
  });
  s+=`<path d="M${p.l} ${p.t}V${h-p.b}H${w-p.r}" fill="none" stroke="#bdcbd9"/><text x="${(p.l+w-p.r)/2}" y="${h-12}" text-anchor="middle">${esc(snapshot.xlabel)}</text><text transform="translate(20 ${(p.t+h-p.b)/2}) rotate(-90)" text-anchor="middle">${esc(ylabel)}</text></g></svg>`;
  if(mono)s=s.replace(/#[0-9a-f]{6}/gi,hex=>{
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const gray=Math.round(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114).toString(16).padStart(2,'0');
    return '#'+gray.repeat(3);
  });
  return s;
}
function clusterTable(test, adjusted=false) {
  const significant=test.clusters.filter(c=>c.significant);
  if(!significant.length)return '<p class="muted">この検定では有意区間は検出されませんでした。</p>';
  return `<div class="table-scroll"><table class="results-table"><thead><tr><th>開始</th><th>終了</th><th>${adjusted?'補正後クラスターp値':'クラスターp値'}</th></tr></thead><tbody>${significant.map(c=>`<tr><td>${num(c.start,0)}</td><td>${num(c.end,0)}</td><td>${esc(pLabel(adjusted?c.pAdjusted:c.p))}</td></tr>`).join('')}</tbody></table></div>`;
}
function plotSection(id,title,svg,caption='') {return `<section class="chart-card"><h3>${id==='mean-plot'?`<span data-user-content>${esc(snapshot.title)}</span> — <span>平均波形と95%信頼区間</span>`:id.startsWith('posthoc-')?`<span>事後比較: </span><span data-user-content>${esc(title.slice(6))}</span>`:esc(title)}</h3><div id="${id}">${svg}</div>${caption}<div class="chart-actions"><button data-svg="${id}">SVGを保存</button><button data-png="${id}">PNGを保存</button></div></section>`;}
function effectPlot(test, id, adjusted=false) {
  const effect=test.effectSize;
  const label={cohen_dz:"Cohen’s d_z",cohen_d_pooled:"Cohen’s d",eta_squared:'η²'}[effect.metric];
  const caption={
    cohen_dz:'対応差の平均を対応差の標本標準偏差で割った効果量です。',
    cohen_d_pooled:'2群の平均差をプールした標本標準偏差で割った効果量です。Welch検定でもこの定義を使用します。',
    eta_squared:'群間平方和を全平方和で割った効果量です。独立した一元配置ANOVAでは偏η²と一致します。'
  }[effect.metric];
  return `<details class="effect-disclosure" data-effect-id="${id}"${expandedEffectPlots.has(id)?' open':''}><summary>効果量曲線</summary>${plotSection(id,'効果量曲線',chartSVG({series:[{values:effect.values,color:'#149489'}],clusters:test.clusters,adjusted,title:label,ylabel:label}),`<p data-user-content>${esc(resultComparisonLabel(test))}</p><p class="muted">${caption}</p><p class="muted">全入力時点の効果量を表示します（101ポイントの入力なら101点）。背景と横棒はSPMで有意と判定された区間です。</p>${effect.metric==='eta_squared'?'':'<p class="muted">正の値は比較の先頭の群が高く、負の値は後の群が高いことを示します。</p>'}`)}</details>`;
}
function renderResults() {
  $('empty-result').hidden=true;$('result-content').hidden=false;$('result-tag').textContent='解析完了';$('result-tag').className='tag done';
  plotCounter=0;
  const main=result.main, isT=result.test!=='anova';
  let html=`<div class="result-summary"><strong>${main.reject?'有意差が検出されました':'有意差は検出されませんでした'}</strong><p>${esc($('test').selectedOptions[0].text)} · α = ${result.alpha} · ${result.x.length}時点</p><p data-user-content>${result.groups.map(g=>`${esc(resultGroupName(g.name))}: n = ${g.n}`).join(' / ')}</p></div>`;
  snapshot.monochrome=monochrome;
  snapshot.highlight=highlight;
  html+=`<div class="chart-actions"><button id="toggle-color" type="button" aria-pressed="${monochrome}">${monochrome?'カラーに切替':'モノクロに切替'}</button><button id="toggle-highlight" type="button" aria-pressed="${highlight}">有意区間ハイライト：${highlight?'ON':'OFF'}</button></div><p class="muted">横棒は有意区間。* p &lt; 0.05、** p &lt; 0.01（事後比較はBonferroni補正後p値）。有意水準0.10でp ≥ 0.05の場合はp値を表示します。</p>`;
  const meanSvg=chartSVG({series:result.groups.map((g,i)=>({values:g.mean,color:colors[i%colors.length],name:resultGroupName(g.name)})),lower:result.groups.map(g=>g.lower),upper:result.groups.map(g=>g.upper),clusters:main.clusters,title:snapshot.title,ylabel:snapshot.ylabel});
  const legend=`<p class="muted">帯は各群の点ごとの95%信頼区間（Studentのt分布）。${highlight?(monochrome?'灰色':'黄色')+'の背景と横棒':'横棒'}は主検定の有意区間です。${isT?'':'ANOVAの有意区間は、少なくとも1群が異なる区間を示します。'}</p>`;
  html+=plotSection('mean-plot',snapshot.title+' — 平均波形と95%信頼区間',meanSvg,legend);
  html+=plotSection('spm-plot',isT?'SPM {t}':'SPM {F}',chartSVG({series:[{values:main.statistic,color:'#245b8c'}],threshold:main.threshold,clusters:main.clusters,title:isT?'SPM t statistic':'SPM F statistic',ylabel:isT?'SPM {t}':'SPM {F}',twoTailed:isT}),`<p class="muted">${monochrome?'灰色':'赤'}の破線はSPMの臨界値です。波形の全時点に対する推論を行っています。</p>`);
  html+=effectPlot(main,'effect-plot');
  html+='<h3 style="margin-top:24px">有意区間</h3><p class="muted">開始・終了は四捨五入した整数で表示します。グラフの有意区間とCSV・JSONには元の精度の値を使用します。</p>'+clusterTable(main);
  if(result.posthocSkipped)html+='<p class="notice">ANOVAが有意でないため、事後比較は実行していません。</p>';
  if(result.posthoc.length){html+='<p class="notice">事後比較は近似的手法です。比較ごとに平滑性を推定する制約があるため、主検定と合わせて解釈してください。Bonferroni補正はα / 全ペア数を使用しています。</p>';result.posthoc.forEach((t,i)=>{html+=plotSection(`posthoc-${i}`,'事後比較: '+resultComparisonLabel(t),chartSVG({series:[{values:t.statistic,color:'#245b8c'}],threshold:t.threshold,clusters:t.clusters,title:resultComparisonLabel(t),ylabel:'SPM {t}',twoTailed:true,adjusted:true}),`<p class="muted">${t.comparisons}比較 · 検定ごとのα = ${num(t.alpha,6)}</p>`)+effectPlot(t,`effect-posthoc-${i}`,true)+clusterTable(t,true);});}
  if(result.warnings.length)html+=`<p class="notice">解析ライブラリからのメッセージ：\n${result.warnings.map(esc).join('\n')}</p>`;
  html+='<div class="exports"><button id="save-csv">結果表 CSV</button><button id="save-json">データ・設定・結果 JSON</button><button id="save-data">入力データ TSV</button></div><p class="muted">有意差が検出されないことは、同等性を意味しません。95%信頼区間の帯は同時信頼帯ではありません。</p>';
  html+=`<p class="muted">spm1d ${esc(result.spm1dVersion)} · ${esc(new Date(snapshot.at).toLocaleString())}</p>`;
  $('result-content').innerHTML=html;
  $('result-content').querySelectorAll('[data-effect-id]').forEach(box=>box.addEventListener('toggle',()=>{if(box.open)expandedEffectPlots.add(box.dataset.effectId);else expandedEffectPlots.delete(box.dataset.effectId);}));
  $('toggle-color').onclick=()=>{monochrome=!monochrome;renderResults();};
  $('toggle-highlight').onclick=()=>{highlight=!highlight;renderResults();};
  $('result-content').querySelectorAll('svg[data-plot-id]').forEach(svg=>{
    const id=svg.dataset.plotId, current=plotSettings[id]||{}, box=document.createElement('details');
    box.className='axis-controls';
    box.innerHTML=`<summary>縦軸を調整</summary><p class="muted">空欄は自動。データの範囲に0を含む場合は、0の目盛りを必ず表示します。表示の変更に再解析は不要です。</p><form><label>最小値<input name="min" type="number" step="any" placeholder="${svg.dataset.axisMin}" value="${current.min??''}"></label><label>最大値<input name="max" type="number" step="any" placeholder="${svg.dataset.axisMax}" value="${current.max??''}"></label><label>目盛り間隔<input name="step" type="number" step="any" placeholder="${svg.dataset.axisStep}" value="${current.step??''}"></label><button type="submit">適用</button><button type="button" data-reset>自動に戻す</button><p role="alert" class="axis-error"></p></form>`;
    svg.parentElement.after(box);
    box.querySelector('form').onsubmit=e=>{e.preventDefault();const next={};for(const input of box.querySelectorAll('input'))if(input.value!=='')next[input.name]=Number(input.value);try{makeAxis([Number(svg.dataset.dataMin),Number(svg.dataset.dataMax)],next);plotSettings[id]=next;snapshot.plotSettings=plotSettings;renderResults();}catch(error){box.querySelector('.axis-error').textContent=error.message;}};
    box.querySelector('[data-reset]').onclick=()=>{delete plotSettings[id];snapshot.plotSettings=plotSettings;renderResults();};
  });
  localization.refresh();
  $('save-data').onclick=()=>download('spm-input.tsv',snapshot.payload.cells.map(r=>r.join('\t')).join('\n'));
  $('save-json').onclick=()=>download('spm-analysis.json',JSON.stringify({schemaVersion:1,...snapshot,result},null,2),'application/json');
  $('save-csv').onclick=()=>{
    const rows=[['test','alpha','comparison','start','end','cluster_p','adjusted_cluster_p','significant','n_groups','n_nodes','spm1d_version'],...[main,...result.posthoc].flatMap(t=>t.clusters.length?t.clusters.map(c=>[result.test,t.alpha,t.label,c.start,c.end,c.p,c.pAdjusted,c.significant,result.groups.length,result.x.length,result.spm1dVersion]):[[result.test,t.alpha,t.label,'','','','',false,result.groups.length,result.x.length,result.spm1dVersion]])];
    download('spm-results.csv','\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8');
  };
  $('result-content').querySelectorAll('[data-svg]').forEach(b=>b.onclick=()=>download(b.dataset.svg+'.svg',$(b.dataset.svg).innerHTML,'image/svg+xml'));
  $('result-content').querySelectorAll('[data-png]').forEach(b=>b.onclick=()=>savePNG(b.dataset.png));
}
async function savePNG(id) {
  const svg=$(id).querySelector('svg');const serialized=new XMLSerializer().serializeToString(svg);
  const url=URL.createObjectURL(new Blob([serialized],{type:'image/svg+xml'}));
  try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=2460;canvas.height=Number(svg.viewBox.baseVal.height)*3;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(blob)download(id+'.png',blob);},'image/png');}catch{showError('PNGを保存できませんでした。SVG形式で保存してください。');}finally{URL.revokeObjectURL(url);}
}
document.addEventListener('languagechange',()=>{localizeSampleHeader();if(result)renderResults();});
cells=initialCells();renderGrid();testChanged();
localization.refresh();
