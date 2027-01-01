const http=require('http'),fs=require('fs'),path=require('path');
const file=path.join(__dirname,'public','index.html');
http.createServer((req,res)=>{
 if(req.url==='/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"ok":true}');}
 fs.readFile(file,(e,d)=>{if(e){res.writeHead(500);return res.end('error');}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});res.end(d);});
}).listen(process.env.PORT||3000);
