import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['public/index.html','text/html']],
  ['/app.mjs', ['public/app.mjs','text/javascript']],
  ['/style.css', ['public/style.css','text/css']],
  ['/schedule.mjs', ['src/schedule.mjs','text/javascript']],
  ['/samples/demo.json', ['samples/demo.json','application/json']],
]);
const port = Number(process.env.PORT ?? 4173);
const server = createServer(async (req,res) => {
  const asset = assets.get((req.url ?? '').split('?')[0]);
  if (!asset || req.method !== 'GET') { res.writeHead(404).end(); return; }
  try {
    const bytes = await readFile(new URL(asset[0], import.meta.url));
    res.writeHead(200, {'Content-Type':asset[1]+'; charset=utf-8','X-Content-Type-Options':'nosniff'}).end(bytes);
  } catch { res.writeHead(500).end('Unable to read asset'); }
});
server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port));
