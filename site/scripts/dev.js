import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { build } from './build.js';
const port = Number(process.env.PORT || 3000);
const origin = 'http://localhost:' + port;
const out = await build(origin);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png',
  '.ttf':'font/ttf','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
createServer(async (req,res)=>{
  try {
    if (!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)) {
      res.writeHead(403).end();return;
    }
    const url = new URL(req.url,'http://'+req.headers.host);
    let file = resolve(out,'.'+decodeURIComponent(url.pathname));
    if (file!==out && !file.startsWith(out+sep)) throw Error('outside web root');
    if (!extname(file)) file = resolve(file,'index.html');
    const content = await readFile(file);
    res.setHeader('Content-Type',types[extname(file)] || 'application/octet-stream');
    // Serve the tester shortcut only on loopback. Keep it out of dist.
    if(file===resolve(out,'app.js')){
      res.setHeader('Cache-Control','no-store');
      res.write(content);
      res.end(`
        window.skipLevel8 = () => {
          if (location.hash !== '#issues') return 'Open Level 8 first.';
          location.hash = 'linkedin';
        };
      `);
    }else res.end(content);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port,'127.0.0.1',()=>console.log('Open '+origin+''));
