// Local static server for the Portfolio OS copy. Mocks the two profile APIs from saved JSON.
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp4':'video/mp4','.mp3':'audio/mpeg','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.glb':'model/gltf-binary','.ico':'image/x-icon'};
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  if (p === '/api/portfolio-profile') p = '/api/profile.json';
  else if (p.startsWith('/api/portfolio-template/')) p = '/api/template.json';
  else if (p === '/portfolio-templates/portfolio-os/screen') p += '.html';
  else if (p === '/') { res.writeHead(302, {Location:'/portfolio-templates/portfolio-os/shell/?username=adityaupadhyay01'}); return res.end(); }
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (p.endsWith('/shell/') || p.endsWith('/shell')) f = path.join(root, 'index.html');
  fs.stat(f, (e, st) => {
    if (e) { res.writeHead(404); return res.end('not found'); }
    const t = types[path.extname(f)] || 'application/octet-stream', range = req.headers.range;
    if (range) { const [s, en] = range.replace('bytes=','').split('-'); const a = +s, b = en ? +en : st.size-1;
      res.writeHead(206, {'Content-Type':t,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':b-a+1});
      return fs.createReadStream(f,{start:a,end:b}).pipe(res); }
    res.writeHead(200, {'Content-Type':t,'Content-Length':st.size,'Accept-Ranges':'bytes'}); fs.createReadStream(f).pipe(res);
  });
}).listen(5173, () => console.log('http://localhost:5173'));
