const {app, BrowserWindow, session, Menu, dialog} = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
let server, win, origin;
const smoke = process.argv.includes('--offline-smoke');
const blocked = [];
const savedDownloads = [];
app.setName('SPM Waveform Lab');
// Chromium background services must not make network requests either.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-sync');
app.commandLine.appendSwitch('no-proxy-server');
app.whenReady().then(async () => {
  const root = path.join(__dirname, 'site');
  const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.py':'text/plain'};
  server = http.createServer((req,res) => {
    if (req.headers.host !== new URL(origin).host || !['GET','HEAD'].includes(req.method)) {res.writeHead(403);res.end();return;}
    let filename;
    try {filename = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, origin).pathname));} catch {res.writeHead(400);res.end();return;}
    if (filename === root) filename = path.join(root,'index.html');
    if (!filename.startsWith(root + path.sep)) {res.writeHead(403);res.end();return;}
    fs.stat(filename,(err,st) => {
      if(err || !st.isFile()){res.writeHead(404);res.end();return;}
      res.writeHead(200,{'Content-Type':types[path.extname(filename)] || 'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self' blob: data:; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self' blob:; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'"});
      if(req.method === 'HEAD')res.end();else fs.createReadStream(filename).pipe(res);
    });
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  session.defaultSession.webRequest.onBeforeRequest((details,callback) => {
    const allowed = details.url.startsWith(origin + '/') || /^(blob:|data:|devtools:)/.test(details.url);
    if(!allowed)blocked.push(details.url);
    callback({cancel: !allowed});
  });
  if(smoke && process.env.SPM_SMOKE_EXPORT_DIR){
    fs.mkdirSync(process.env.SPM_SMOKE_EXPORT_DIR,{recursive:true});
    session.defaultSession.on('will-download',(event,item)=>{
      item.setSavePath(path.join(process.env.SPM_SMOKE_EXPORT_DIR,item.getFilename()));
      item.once('done',(event,state)=>savedDownloads.push({file:item.getFilename(),state}));
    });
  }
  Menu.setApplicationMenu(Menu.buildFromTemplate([{label:app.name,submenu:[{role:'about'},{type:'separator'},{role:'quit'}]},{label:'編集',submenu:[{role:'undo'},{role:'redo'},{type:'separator'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]},{label:'表示',submenu:[{role:'reload'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{role:'togglefullscreen'}]}]));
  const createWindow = async () => {
    win = new BrowserWindow({width:1280,height:900,minWidth:820,minHeight:600,show:!smoke,title:app.name,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,spellcheck:false}});
    win.webContents.setWindowOpenHandler(() => {dialog.showMessageBox(win,{message:'このリンクはオンラインの参考資料です。',detail:'オフライン版の解析にはインターネット接続は必要ありません。'});return {action:'deny'};});
    win.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith(origin+'/'))event.preventDefault();});
    win.on('closed',()=>{win=null;});
    await win.loadURL(origin + '/');
    if(smoke){
      try {
        const result = await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'smoke.js'),'utf8'));
        if(process.env.SPM_SMOKE_EXPORT_DIR){
          for(let i=0;i<100 && savedDownloads.length<3;i++)await new Promise(r=>setTimeout(r,100));
          if(savedDownloads.length!==3 || savedDownloads.some(d=>d.state!=='completed'))throw Error('Export check failed: '+JSON.stringify(savedDownloads));
        }
        if(process.env.SPM_SMOKE_SCREENSHOT)fs.writeFileSync(process.env.SPM_SMOKE_SCREENSHOT,(await win.webContents.capturePage()).toPNG());
        console.log('OFFLINE_SMOKE '+JSON.stringify({result,blocked,savedDownloads}));
        app.exit(blocked.length ? 1 : 0);
      }catch(error){console.error(error);app.exit(1);}
    }
  };
  app.on('activate',()=>{if(!win)createWindow();});
  await createWindow();
}).catch(error=>{console.error(error);app.exit(1);});
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>server?.close());
