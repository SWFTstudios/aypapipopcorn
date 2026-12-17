import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
mkdirSync('dist/media',{recursive:true})
for(const name of ['app.js','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])execFileSync(process.execPath,['--check',name])
for(const file of ['index.html','style.css','app.js','papi.svg','viewer.mjs','flight.mjs','kernels.mjs','play.mjs'])copyFileSync(file,'dist/'+file)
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
for(const filename of ['index.html','viewer.mjs','flight.mjs','play.mjs']){
 const file='dist/'+filename
 const source=readFileSync(file,'utf8')
 writeFileSync(file,source.replace(/(kernels\.mjs|play\.mjs|flight\.mjs|viewer\.mjs|app\.js|style\.css|snack\.json|three\.module\.js)(?=['"])/g,'$1?v='+version))
}
// three.module.js imports three.core.js without a version, so stamp it too.
const three=readFileSync('dist/three.module.js','utf8')
writeFileSync('dist/three.module.js',three.replace(/(['"]\.\/three\.core\.js)(['"])/g,'$1?v='+version+'$2'))
// Versioned files never change under the same URL, so browsers can keep them for a year.
const keep='  Cache-Control: public, max-age=31536000, immutable\n'
writeFileSync('dist/_headers','/*.mjs\n'+keep+'/*.js\n'+keep+'/*.css\n'+keep+'/snack.json\n'+keep+'/media/*\n  Cache-Control: public, max-age=604800\n')
