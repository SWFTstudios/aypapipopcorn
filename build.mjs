import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
mkdirSync('dist/media',{recursive:true})
for(const name of ['app.js','balcony.js','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])execFileSync(process.execPath,['--check',name])
for(const file of ['index.html','style.css','app.js','balcony.js','papi.svg','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])copyFileSync(file,'dist/'+file)
for(const f of readdirSync('media'))copyFileSync('media/'+f,'dist/media/'+f)
const data=gunzipSync(readFileSync('snack.json.gz'))
const models=JSON.parse(data)
for(const name of ['Tub','Pouch','Pop','Small']){
 const {p,i}=models[name]
 if(!p.length||!i.length||i.flat().some(a=>a<0||a>=p.length))throw Error(name)
 console.log(name,p.length,'vertices')
}
writeFileSync('dist/snack.json',data)
copyFileSync('node_modules/three/build/three.module.js','dist/three.module.js')
copyFileSync('node_modules/three/build/three.core.js','dist/three.core.js')
copyFileSync('node_modules/three/LICENSE','dist/three-license.txt')
// Publish a matching set of modules and styles for each release.
const version=process.env.WORKERS_CI_COMMIT_SHA?.slice(0,12)||Date.now().toString(36)
// Use release-specific paths so stale edge assets cannot replace today's storefront.
const assets=['app.js','balcony.js','viewer.mjs','flight.mjs','play.mjs','kernels.mjs','style.css','three.module.js','three.core.js']
const stamp=file=>file.replace(/(\.[^.]+)$/,'.'+version+'$1')
for(const name of ['index.html',...assets]){
 let source=readFileSync('dist/'+name,'utf8')
 for(const asset of assets)source=source.replaceAll("'./"+asset+"'", "'./"+stamp(asset)+"'").replaceAll('"./'+asset+'"','"./'+stamp(asset)+'"').replaceAll('"'+asset+'"','"'+stamp(asset)+'"')
 writeFileSync('dist/'+(name==='index.html'?name:stamp(name)),source)
}
const keep='  Cache-Control: public, max-age=31536000, immutable\n'
writeFileSync('dist/_headers',assets.map(name=>'/'+stamp(name)+'\n'+keep).join('')+'/index.html\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n/media/*\n  Cache-Control: public, max-age=604800\n')
