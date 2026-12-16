import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {decodeCSV, parseCSV, readWorksheet, extractAnalysisTable, suggestHeaderRow, describeColumns, prepareColumnTable, extractTrialId} from '../dist/data-import.mjs';

const context=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../dist/vendor/xlsx.full.min.js',import.meta.url),'utf8'),context);
const XLSX=context.XLSX;

test('CSV: BOM, quoted delimiters, escaped quotes, line breaks, scientific notation and blanks',()=>{
  const text='\uFEFFTime,"A, left","A, left","B ""right""",B\r\n0,1e-3,,3,4\r\n1,2,3,4,5\r\n2,3,4,5,6\r\n';
  const out=parseCSV(text);
  assert.equal(out.delimiter,',');
  assert.deepEqual(out.rows[0],['Time','A, left','A, left','B "right"','B']);
  assert.deepEqual(out.rows[1],['0','1e-3','','3','4']);
  assert.equal(out.rows.length,4);
  assert.equal(parseCSV('"a\nb",c\n1,2').rows[0][0],'a\nb');
  assert.throws(()=>parseCSV('"unfinished,1\n2,3'),/引用符/);
});

test('CSV: delimiter detection, explicit tabs and internal missing rows',()=>{
  assert.equal(parseCSV('Time;A;A;B;B\n0;1;2;3;4').delimiter,';');
  const tab=parseCSV('Time\tA\tB\n0\t1\t2\n\n2\t3\t4','tab');
  assert.equal(tab.rows.length,4);
  assert.deepEqual(tab.rows[2],['','','']);
});

test('CSV: UTF-8, Shift_JIS and UTF-16 decoding',()=>{
  const text='時間,A群,B群\n0,1,2';
  assert.equal(decodeCSV(new TextEncoder().encode(text).buffer).text,text);
  // Shift_JIS: 時間 (8e9e 8ad4)
  const sjis=Uint8Array.from([0x8e,0x9e,0x8a,0xd4,0x2c,0x41]);
  const decoded=decodeCSV(sjis.buffer);
  assert.equal(decoded.text,'時間,A');assert.equal(decoded.encoding,'shift_jis');
  const utf16=Uint8Array.from([0xff,0xfe,0x41,0,0x2c,0,0x42,0]);
  assert.equal(decodeCSV(utf16.buffer).text,'A,B');
});

test('Excel: XLSX and XLS, multiple sheets and Colab header at row 5',()=>{
  const source=[['Visual3D'],['metadata'],[],[],['Time','A','A','B','B'],[0,1,2,3,4],[1,2,3,4,5],[2,3,4,5,6]];
  for(const bookType of ['xlsx','xls']) {
    const book=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['other']]),'別シート');
    XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(source),'波形データ');
    const encoded=XLSX.write(book,{type:'array',bookType});
    const restored=XLSX.read(encoded,{type:'array',cellFormula:true});
    assert.equal(restored.SheetNames[1],'波形データ');
    const out=readWorksheet(XLSX,restored,'波形データ');
    assert.equal(out.rows.length,8);
    assert.deepEqual(out.rows[4],source[4]);
    assert.deepEqual(extractAnalysisTable(out.rows,5,6,8),[source[4],...source.slice(5)].map(r=>r.map(String)));
  }
});

test('Excel: blank cells, cached and uncached formulas, empty sheets',()=>{
  const sheet={'!ref':'A1:C4', A1:{t:'s',v:'Time'},B1:{t:'s',v:'A'},C1:{t:'s',v:'B'},
    A2:{t:'n',v:0}, B2:{t:'n',f:'1+2',v:3}, C2:{t:'n',f:'1+2'},
    A3:{t:'n',v:1}, C3:{t:'e',v:7,w:'#DIV/0!'},A4:{t:'n',v:2}};
  const out=readWorksheet(XLSX,{Sheets:{Data:sheet}},'Data');
  assert.equal(out.formulas,true);assert.deepEqual(out.rows[1],['0','3','#未計算']);
  assert.deepEqual(out.rows[2],['1','','#DIV/0!']);
  assert.throws(()=>readWorksheet(XLSX,{Sheets:{Empty:{}}},'Empty'),/空/);
});

test('Range: reject invalid ranges and preserve missing observations',()=>{
  const rows=[['Time','A','B'],['0','1','2'],['1','2','3'],['','','']];
  assert.deepEqual(extractAnalysisTable(rows,1,2,4).at(-1),['','','']);
  for(const args of [[0,2,4],[1,1,4],[1,2,9],[1,2,3],[1.5,2,4]])
    assert.throws(()=>extractAnalysisTable(rows,...args));
  assert.throws(()=>parseCSV(Array(203).fill('x').join(',')),/列/);
});

test('Visual3D: row 5 groups, exclude summaries, rename columns, preserve values',()=>{
  const labels=['','','','','',...Array(6).fill('PIN'),...Array(3).fill('XXX'),...Array(6).fill('VASS')];
  const rows=[Array(20).fill('source'),Array(20).fill('signal'),['','Mean','Std Dev','Mean','Std Dev',...Array(15).fill('LINK_MODEL_BASED')],Array(20).fill(''),labels,
    ...Array.from({length:101},(_,i)=>[String(i+1),...Array.from({length:19},(_,c)=>String(i*20+c))])];
  assert.equal(suggestHeaderRow(rows),5);
  const columns=describeColumns(rows,5,'normalize');
  assert.deepEqual(columns.filter(c=>c.included).map(c=>c.index),Array.from({length:15},(_,i)=>i+5));
  columns.forEach(c=>{if(c.name==='PIN')c.name='条件A';});
  columns[11].included=false; // One XXX waveform excluded.
  columns[12].name='別条件'; // Per-column reassignment.
  const result=prepareColumnTable(rows,5,6,106,columns,'normalize');
  assert.equal(result.length,102);assert.equal(result[0].length,15);
  assert.equal(result[0].filter(v=>v==='条件A').length,6);
  assert.equal(result[0].filter(v=>v==='XXX').length,1);
  assert.equal(result[0].filter(v=>v==='別条件').length,1);
  assert.equal(result[1][0],'0');assert.equal(result.at(-1)[0],'100');
  assert.equal(result[1][1],rows[5][5]);assert.equal(result.at(-1).at(-1),rows.at(-1).at(-1));
  assert.equal(rows[4][5],'PIN');
  const originalAxis=prepareColumnTable(rows,5,6,106,columns,'source');
  assert.equal(originalAxis[1][0],'1');assert.equal(originalAxis.at(-1)[0],'101');
  columns[5].name=' ';
  assert.throws(()=>prepareColumnTable(rows,5,6,106,columns,'normalize'),/グループ名/);
});

test('Simple CSV: first-row header and no time column supported',()=>{
  const rows=[['A','A','B','B'],['1','2','3','4'],['2','3','4','5'],['3','4','5','6']];
  assert.equal(suggestHeaderRow(rows),1);
  const columns=describeColumns(rows,1,'none');
  assert.equal(columns.filter(c=>c.included).length,4);
  const table=prepareColumnTable(rows,1,2,4,columns,'none');
  assert.deepEqual(table[0],['時間','A','A','B','B']);
  assert.deepEqual(table[1],['0','1','2','3','4']);
});

test('Visual3D TXT: ITEM header, summary exclusion and 101 samples',()=>{
  const rows=parseCSV([
    '\tSummary\tSummary\ttrialA.c3d\ttrialB.c3d',
    '\tAngle\tAngle\tAngle\tAngle',
    '\tMean\tStd Dev\tLINK_MODEL_BASED\tLINK_MODEL_BASED',
    '\t\t\tOriginal\tOriginal',
    'ITEM\t\t\t1\t1',
    ...Array.from({length:101},(_,i)=>`${i+1}\t0\t0\t${i/10}\t${-i/10}`)
  ].join('\r\n')).rows;
  assert.equal(suggestHeaderRow(rows),5);
  const columns=describeColumns(rows,5,'normalize');
  assert.deepEqual(columns.filter(c=>c.included).map(c=>c.index),[3,4]);
  columns[3].name='A';columns[4].name='B';
  const table=prepareColumnTable(rows,5,6,106,columns,'normalize');
  assert.equal(table.length,102);
  assert.deepEqual(table[1],['0','0','0']);
  assert.deepEqual(table.at(-1),['100','10','-10']);
});

test('Trial ID: extract C00/D00 numbers without surrounding path text',()=>{
  assert.equal(extractTrialId(String.raw`D:\Data\20260411_C0001_pose_filt_0.c3d`),'C0001');
  assert.equal(extractTrialId('/Data/20260411_D0023_pose.c3d'),'D0023');
  assert.equal(extractTrialId('C0099.c3d'),'C0099');
  for(const name of ['VASS','Mean','',undefined,'C0123.c3d','XC0001.c3d','C0001abc.c3d'])assert.equal(extractTrialId(name),'');
});

test('Visual3D JSON: preserve data and metadata; reject inconsistent or missing values',async()=>{
  const {parseVisual3DJSON}=await import('../dist/data-import.mjs');
  const source={title:'Trunk',graphdata:[{filename:'C0001.c3d',type:'LINK_MODEL_BASED',name:'Angle',Y_axis_label:'Angle (deg)',frames:3,data:[0,1.5,-2]}]};
  const parsed=parseVisual3DJSON(JSON.stringify(source));
  assert.equal(parsed.header,5);assert.equal(parsed.title,'Trunk');assert.equal(parsed.yLabels[1],'Angle (deg)');
  assert.deepEqual(parsed.rows.slice(5),[['1','0'],['2','1.5'],['3','-2']]);
  for(const value of ['{','{}','{"graphdata":[]}',JSON.stringify({...source,graphdata:[{...source.graphdata[0],frames:4}]}),JSON.stringify({...source,graphdata:[{...source.graphdata[0],data:[0,null,2]}]})])assert.throws(()=>parseVisual3DJSON(value));
});
