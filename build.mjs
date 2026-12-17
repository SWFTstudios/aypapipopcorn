import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
mkdirSync('dist',{recursive:true})
for(const name of ['app.js','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])execFileSync(process.execPath,['--check',name])
for(const file of ['index.html','style.css','app.js','papi.svg','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])copyFileSync(file,'dist/'+file)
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
for(const filename of ['index.html','viewer.mjs','flight.mjs','play.mjs']){
 const file='dist/'+filename
 const source=readFileSync(file,'utf8')
 writeFileSync(file,source.replace(/(kernels\.mjs|play\.mjs|flight\.mjs|viewer\.mjs|app\.js|style\.css|snack\.json|three\.module\.js)(?=['"])/g,'$1?v='+version))
}
