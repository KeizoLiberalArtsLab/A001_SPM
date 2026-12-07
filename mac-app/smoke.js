(async () => {
  const guideIds = ['reporting-spm', 'reporting-spm-ja'];
  for (const id of guideIds) {
    const guide = document.getElementById(id);
    if (!guide || !guide.querySelector('summary') || guide.querySelectorAll('ul li').length !== 4) {
      throw Error('Missing manuscript examples: ' + id);
    }
    guide.querySelector('summary').click();
    if (!guide.open) throw Error('Cannot open manuscript examples: ' + id);
    for (const doi of ['10.1080/10255842.2010.527837', '10.18637/jss.v071.i07']) {
      if (!guide.querySelector('a[href="https://doi.org/' + doi + '"]')) throw Error('Missing citation: ' + doi);
    }
    guide.querySelector('summary').click();
  }
  function analyze(worker, spm1dVersion, test) {
    const cells = [['time',...Array(8).fill('A'),...Array(8).fill('B'),...Array(8).fill('C')]];
    for(let t=0;t<=100;t++)cells.push([t,...Array.from({length:24},(_,j)=>Math.sin(t/18)+Math.sin(t/(7+j*.13)+j)*.15 + Math.cos(j*2.1)*.2 + Math.floor(j/8)*Math.exp(-(((t-50)/18)**2))*.5)]);
    window.__smokeCells=cells;
    return new Promise((resolve,reject)=>{
      worker.onmessage=({data})=>{if(data.type==='error')reject(Error(data.text));if(data.type==='result')resolve(data.result);};
      worker.onerror=reject;
      worker.postMessage({spm1dVersion,cells,hasTime:true,test,groups:test==='anova'?['A','B','C']:['A','B'],alpha:.05,pairedConfirmed:true,posthoc:true});
    });
  }
  const results=[];
  for(const version of ['0.5.1', '0.4.54']) {
    const worker = new Worker('./worker.js');
    try {
      for(const test of ['paired','student','welch','anova']) {
        const r=await analyze(worker,version,test);
        if(r.spm1dVersion!==version || !Number.isFinite(r.main.threshold) || r.main.statistic.length!==101)throw Error('Invalid result '+version+' '+test);
        results.push({version,test,threshold:r.main.threshold,reject:r.main.reject,posthoc:r.posthoc?.length});
      }
    } finally {worker.terminate();}
  }
  const language=document.querySelector('#language');
  language.value='en';language.dispatchEvent(new Event('change'));
  await new Promise(r=>setTimeout(r,100));
  if(document.documentElement.lang!=='en')throw Error('Language switch failed');
  const waitFor=async fn=>{for(let i=0;i<1200;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('UI timed out');};
  const book=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(window.__smokeCells.map(r=>r.slice(0,17))),'Offline Test');
  const bytes=XLSX.write(book,{type:'array',bookType:'xlsx'});
  const transfer=new DataTransfer();transfer.items.add(new File([bytes],'offline-test.xlsx'));
  const input=document.querySelector('#data-file');input.files=transfer.files;input.dispatchEvent(new Event('change'));
  await waitFor(()=>!document.querySelector('#file-panel').hidden);
  if(!document.querySelector('#file-error').hidden)throw Error('Excel import failed');
  document.querySelector('#apply-file').click();
  document.querySelector('#paired-confirm').checked=true;
  const selector=document.querySelector('#spm-version');
  if(selector.value!=='0.5.1')throw Error('Latest version is not the default');
  for(const version of ['0.5.1','0.4.54','0.5.1']){
    if(selector.value!==version){
      selector.value=version;selector.dispatchEvent(new Event('change'));
      if(!document.querySelector('#result-content').hidden)throw Error('Previous result was not invalidated');
    }
    document.querySelector('#run').click();
    await waitFor(()=>!document.querySelector('#result-content').hidden || !document.querySelector('#error').hidden);
    if(!document.querySelector('#error').hidden)throw Error(document.querySelector('#error').textContent);
    if(document.querySelectorAll('svg.plot').length<2)throw Error('Plots missing');
    if(!document.querySelector('#result-content').textContent.includes('spm1d '+version))throw Error('Wrong engine version');
  }
  const response=await fetch('./vendor/xlsx.full.min.js');if(!response.ok)throw Error('Missing Excel reader');
  document.querySelector('#save-json').click();
  document.querySelector('#save-csv').click();
  document.querySelector('#save-data').click();
  document.querySelector('#result-content').scrollIntoView({block:'start'});
  await new Promise(r=>setTimeout(r,500));
  return {results,language:document.documentElement.lang,excelReader:true,excelImport:true,renderedPlots:document.querySelectorAll('svg.plot').length};
})()
