import {mkdirSync,cpSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
const assets={}
for(const file of readdirSync('web',{recursive:true,withFileTypes:true})){
 if(!file.isFile())continue
 const path=file.parentPath+'/'+file.name
 const type={svg:'image/svg+xml',html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',png:'image/png',woff:'font/woff',woff2:'font/woff2'}[file.name.split('.').pop()]
 if(type)assets[path.slice(3)]=[type,readFileSync(path).toString('base64')]
}
mkdirSync('dist/server',{recursive:true})
for(const dir of ['.openai','drizzle'])cpSync(dir,'dist/'+dir,{recursive:true})
writeFileSync('dist/server/index.js',readFileSync('worker.js','utf8')+'\nconst assets='+JSON.stringify(assets))
