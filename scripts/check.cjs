const fs=require('node:fs');
const path=require('node:path');
const parser=require(process.env.FITTRACK_BABEL_PARSER||'@babel/parser');
const root=path.resolve(__dirname,'..');
const files=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','.expo','dist','dist-check','.bootstrap'].includes(e.name))continue;const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.js'))files.push(p);}}
walk(root);
let errors=0;
for(const file of files){try{const ast=parser.parse(fs.readFileSync(file,'utf8'),{sourceType:'module',plugins:['jsx']});for(const n of ast.program.body){if(n.type==='ImportDeclaration'&&n.source.value.startsWith('.')){const p=path.resolve(path.dirname(file),n.source.value);if(!['','.js','.web.js','/index.js'].some(ext=>fs.existsSync(p+ext)))throw new Error('Missing import: '+n.source.value);}}}catch(e){errors++;console.error(path.relative(root,file)+': '+e.message);}}
for(const f of ['package.json','app.json','firebase.json','eas.json'])JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
console.log(`${files.length} JavaScript files parsed; ${errors} errors. Relative imports and JSON checked.`);
process.exitCode=errors?1:0;
