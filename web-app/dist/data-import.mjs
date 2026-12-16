export const FILE_LIMIT = 20 * 1024 * 1024;
export const PREVIEW_ROWS = 10000;
export const PREVIEW_COLS = 201;

export function decodeCSV(buffer, encoding = 'auto') {
  const bytes = new Uint8Array(buffer);
  let detected = encoding;
  if (encoding === 'auto') {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) detected = 'utf-16le';
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) detected = 'utf-16be';
    else {
      try { return {text: new TextDecoder('utf-8', {fatal:true}).decode(bytes), encoding:'UTF-8'}; }
      catch { detected = 'shift_jis'; }
    }
  }
  return {text: new TextDecoder(detected, {fatal:true}).decode(bytes), encoding:detected};
}

export function detectDelimiter(text) {
  const counts = [[],[],[]], candidates = [',','\t',';'];
  let quoted = false, row = [0,0,0];
  for (let i=0; i<text.length && counts[0].length<30; i++) {
    const c = text[i];
    if (c === '"') { if(quoted && text[i+1] === '"')i++;else quoted=!quoted; }
    else if (!quoted && c === '\n') { row.forEach((n,j)=>counts[j].push(n));row=[0,0,0]; }
    else if (!quoted) { const j=candidates.indexOf(c);if(j>=0)row[j]++; }
  }
  if(row.some(Boolean))row.forEach((n,j)=>counts[j].push(n));
  const scores=counts.map(ns=>{
    const frequency=new Map();ns.filter(n=>n>0).forEach(n=>frequency.set(n,(frequency.get(n)||0)+1));
    return [...frequency].reduce((best,[n,count])=>Math.max(best,count*1000+n),0);
  });
  return candidates[scores.indexOf(Math.max(...scores))];
}

export function trimTable(rows) {
  let end=rows.length, width=0;
  while(end && rows[end-1].every(v=>String(v??'').trim()===''))end--;
  for(let r=0;r<end;r++) for(let c=0;c<rows[r].length;c++) if(String(rows[r][c]??'').trim()!=='')width=Math.max(width,c+1);
  if(!end||!width)throw new Error('ファイルまたはシートにデータがありません。');
  if(end>PREVIEW_ROWS||width>PREVIEW_COLS)throw new Error(`プレビューの上限は${PREVIEW_ROWS}行・${PREVIEW_COLS}列です。必要なデータを別ファイルに分けてください。`);
  return rows.slice(0,end).map(row=>Array.from({length:width},(_,i)=>String(row[i]??'')));
}

export function parseCSV(text, delimiter = 'auto') {
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const separator=delimiter==='auto'?detectDelimiter(text):delimiter==='tab'?'\t':delimiter;
  let rows=[], row=[], value='', quoted=false, closed=false;
  const pushRow=()=>{row.push(value);rows.push(row);row=[];value='';closed=false;
    if(rows.length>PREVIEW_ROWS+1)throw new Error(`CSVは${PREVIEW_ROWS}行以下にしてください。`);};
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(quoted) { if(c==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else value+=c; }
    else if(c===separator){row.push(value);value='';closed=false;if(row.length>=PREVIEW_COLS)throw new Error(`CSVは${PREVIEW_COLS}列以下にしてください。`);}
    else if(c==='\n')pushRow();
    else if(c==='"' && value===''){quoted=true;}
    else {if(closed && c.trim())throw new Error('CSVの引用符の後に不正な文字があります。');if(!closed)value+=c;}
  }
  if(quoted)throw new Error('CSVの引用符が閉じられていません。');
  if(value!==''||row.length)pushRow();
  return {rows:trimTable(rows), delimiter:separator};
}

export function readWorksheet(XLSX, workbook, name) {
  const sheet=workbook.Sheets[name];
  if(!sheet||!sheet['!ref'])throw new Error('このシートは空です。別のシートを選んでください。');
  const range=XLSX.utils.decode_range(sheet['!ref']);
  if(range.e.r>=PREVIEW_ROWS||range.e.c>=PREVIEW_COLS)throw new Error(`このシートは${PREVIEW_ROWS}行・${PREVIEW_COLS}列を超えています。不要な行・列を削除したファイルを使ってください。`);
  let formulas=false;
  const rows=Array.from({length:range.e.r+1},(_,r)=>Array.from({length:range.e.c+1},(_,c)=>{
    const cell=sheet[XLSX.utils.encode_cell({r,c})];
    if(!cell)return '';
    if(cell.f)formulas=true;
    if(cell.f && cell.v==null)return '#未計算';
    if(cell.t==='e')return cell.w||'#ERROR';
    return cell.v==null?'':String(cell.v);
  }));
  return {rows:trimTable(rows), formulas};
}

export function extractAnalysisTable(rows, header, start, end) {
  if(![header,start,end].every(Number.isInteger)||header<1||start<=header||end<start||end>rows.length)
    throw new Error('行番号を確認してください。グループ名の行より後に、データ開始行と終了行を指定します。');
  if(end-start+1<3)throw new Error('データを3時点以上選んでください。');
  if(end-start+1>2001)throw new Error('解析できるデータは2001時点までです。');
  // Keep internal missing cells, rows and columns. No implicit filling or dropping.
  return [rows[header-1],...rows.slice(start-1,end)].map(row=>[...row]);
}

export function suggestHeaderRow(rows) {
  const valid = index => {
    const labels=rows[index]?.slice(1).filter(v=>String(v).trim()!=='' )||[];
    if(labels.length<2 || !labels.some(v=>!Number.isFinite(Number(v))))return false;
    const next=rows[index+1]?.filter(v=>String(v).trim()!=='')||[];
    return next.length>=3 && next.filter(v=>Number.isFinite(Number(v))).length/next.length>.8;
  };
  // Visual3D text exports use numeric component labels after the ITEM cell.
  if(String(rows[4]?.[0]??'').trim().toUpperCase()==='ITEM'
    && rows[2]?.some(v=>/^(mean|std dev|link_model_based)$/i.test(String(v).trim()))
    && rows[5]?.length>=3
    && rows[5].every(v=>String(v).trim()!=='' && Number.isFinite(Number(v))))return 5;
  if(valid(4))return 5;
  for(let i=0;i<Math.min(20,rows.length-1);i++)if(valid(i))return i+1;
  return 1;
}

export function describeColumns(rows, header, mode='source') {
  const labels=rows[header-1];
  if(!labels)throw new Error('グループ名の行番号を確認してください。');
  return labels.map((v,index)=>({index,original:String(v).trim(),name:String(v).trim(),
    included:!(index===0&&mode!=='none') && String(v).trim()!==''}));
}

export function prepareColumnTable(rows, header, start, end, columns, mode='source') {
  const table=extractAnalysisTable(rows,header,start,end);
  const chosen=columns.filter(c=>c.included && !(c.index===0&&mode!=='none'));
  if(!chosen.length)throw new Error('解析に使う波形列にチェックを入れてください。');
  if(chosen.some(c=>!String(c.name).trim()))throw new Error('解析に使う各列にグループ名を入力してください。');
  if(chosen.some(c=>!Number.isInteger(c.index)||c.index<0||c.index>=table[0].length))throw new Error('列の選択を確認してください。');
  const count=table.length-1;
  return [['時間',...chosen.map(c=>c.name.trim())],...table.slice(1).map((row,i)=>[
    mode==='source'?row[0]:String(i*100/(count-1)),...chosen.map(c=>row[c.index])])];
}

// Display only the numbered trial identifier from a source path or filename.
export function extractTrialId(value) {
  const filename=String(value??'').split(/[\\/]/).at(-1);
  return filename.match(/(?:^|[^a-z0-9])([cd]00\d+)(?![a-z0-9])/i)?.[1]??'';
}

export function parseVisual3DJSON(text) {
  let source;
  try { source=JSON.parse(text.replace(/^\uFEFF/,'')); }
  catch { throw new Error('JSONの形式を確認してください。'); }
  const signals=source?.graphdata;
  if(!Array.isArray(signals)||!signals.length||signals.length>=PREVIEW_COLS)
    throw new Error('JSONのgraphdataには1〜200列の波形が必要です。');
  const points=signals[0]?.data?.length;
  if(!Number.isInteger(points)||points<3||points>2001)
    throw new Error('JSONの波形は3〜2001時点にしてください。');
  for(const signal of signals) {
    if(!signal||!Array.isArray(signal.data)||signal.data.length!==points
      ||signal.data.some(v=>typeof v!=='number'||!Number.isFinite(v))
      ||(signal.frames!==undefined&&signal.frames!==points))
      throw new Error('JSONの各波形の時点数・数値・framesを確認してください。');
    for(const key of ['filename','name','type','folder','Y_axis_label'])
      if(signal[key]!==undefined&&typeof signal[key]!=='string')throw new Error('JSONの見出し情報は文字列で指定してください。');
  }
  if(source.title!==undefined&&typeof source.title!=='string')throw new Error('JSONの見出し情報は文字列で指定してください。');
  const rows=[
    ['',...signals.map(s=>s.filename??'')],
    ['',...signals.map(s=>s.name??'')],
    ['',...signals.map(s=>s.type??'')],
    ['',...signals.map(s=>s.folder??'')],
    ['ITEM',...signals.map(s=>/^(mean|std dev)$/i.test(s.type?.trim()??'')?'':'1')],
    ...Array.from({length:points},(_,i)=>[String(i+1),...signals.map(s=>String(s.data[i]))])
  ];
  return {rows:trimTable(rows),header:5,timeMode:'normalize',title:source.title??'',
    yLabels:['',...signals.map(s=>s.Y_axis_label??'')]};
}
