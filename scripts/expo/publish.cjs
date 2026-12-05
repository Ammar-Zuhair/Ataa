const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { Snack, setSnackSDKFetch } = require('snack-sdk');
const snackRequire = createRequire(require.resolve('snack-sdk'));
const { parseRuntimeUrl } = snackRequire('snack-content/build/urls');
setSnackSDKFetch((url, init) => fetch(url, init));
const app = process.argv[2];
if (!['customer','admin'].includes(app)) throw new Error('Expected customer or admin');
const checkOnly = process.argv[3] === '--check';
if (process.argv.length > (checkOnly ? 4 : 3)) throw new Error('Usage: node publish.cjs customer|admin [--check]');
const repository = path.resolve(__dirname, '../..');
const root = path.join(repository, app);
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd:repository, encoding:'utf8' }).trim();
const remote = `https://raw.githubusercontent.com/Ammar-Zuhair/Ataa/${sourceCommit}/${app}/`;
const assetPaths = { icon:'assets/icon.jpg', intro:'assets/intro.mp4', font:'assets/NotoSansArabic.ttf' };
const assetSources = Object.fromEntries(Object.entries(assetPaths).map(([key,file]) => [key,{ uri:remote+file }]));
const ts = require(path.join(root, 'node_modules/typescript'));
const sources = new Map();
function resolveSource(parent, target) {
  const base = path.resolve(path.dirname(parent), target);
  if (!base.startsWith(root + path.sep)) throw new Error(`Import escapes app: ${target}`);
  const resolved = [base, base+'.ts', base+'.tsx', base+'.json', path.join(base,'index.ts'), path.join(base,'index.tsx')].find(file => fs.existsSync(file) && fs.statSync(file).isFile());
  if (!resolved) throw new Error(`Cannot resolve ${target} from ${parent}`);
  return resolved;
}
function visit(file) {
  if (sources.has(file)) return;
  const source = fs.readFileSync(file,'utf8');
  sources.set(file, source);
  if (file.endsWith('.json')) return;
  const parsed = ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  for (const node of parsed.statements) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier?.text.startsWith('.')) visit(resolveSource(file,node.moduleSpecifier.text));
  }
}
visit(path.join(root,'App.tsx'));
for (const file of [...Object.values(assetPaths), 'assets/OFL.txt', ...[...sources.keys()].map(file => path.relative(root,file))]) {
  const committed = execFileSync('git', ['show', `${sourceCommit}:${app}/${file}`], { cwd:repository, maxBuffer:4*1024*1024 });
  if (!committed.equals(fs.readFileSync(path.join(root,file)))) throw new Error(`Commit app changes before publication: ${app}/${file}`);
}
const files = {};
for (const [absolute, original] of sources) {
  const file=path.relative(root,absolute).replaceAll(path.sep,'/');
  if (file.endsWith('.json')) {
    files[file.replace(/\.json$/,'.js')] = {type:'CODE',contents:'export default '+original+';\n'};
    continue;
  }
  let source=original.replace(/(['"]\.[^'"]+)\.json(['"])/g,'$1$2');
  let usesAssets=false;
  // URI sources avoid Snack parsing binary assets as JavaScript in saved/live sessions.
  source=source.replace(/require\(['"](\.[^'"]+)['"]\)/g,(expression,target)=>{
    const relative=path.relative(root,path.resolve(path.dirname(absolute),target)).replaceAll(path.sep,'/');
    const key=Object.keys(assetPaths).find(key=>assetPaths[key]===relative);
    if (!key) throw new Error(`Unsupported require in Snack: ${file}: ${target}`);
    usesAssets=true;
    return `assetSources.${key}`;
  });
  if(usesAssets) {
    let target=path.relative(path.dirname(absolute),path.join(root,'src/assets')).replaceAll(path.sep,'/');
    if(!target.startsWith('.'))target='./'+target;
    source=`import assetSources from '${target}';\n`+source;
  }
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React } });
  let contents=compiled.outputText;
  if(contents.includes('React.createElement') && !/import React\b/.test(contents)) contents="import React from 'react';\n"+contents;
  files[file.replace(/\.tsx?$/,'.js')] = { type:'CODE', contents };
}
files['src/assets.js'] = { type:'CODE', contents:'export default '+JSON.stringify(assetSources)+';\nexport const notoSansArabicLicense = '+JSON.stringify(fs.readFileSync(path.join(root,'assets/OFL.txt'),'utf8'))+';\n' };
if (Object.values(files).some(file => file.type !== 'CODE') || Object.values(files).some(file => /require\([\"']\.\.\/assets\//.test(file.contents))) throw new Error('Binary require or raw asset in Snack files');
const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const importedPackages = new Set();
for (const file of Object.values(files)) {
  for (const match of file.contents.matchAll(/(?:from\s*|require\()\s*['"]([^'"]+)['"]/g)) {
    const imported = match[1];
    if (!imported.startsWith('.')) importedPackages.add(imported.startsWith('@') ? imported.split('/').slice(0,2).join('/') : imported.split('/')[0]);
  }
}
const deps = Object.fromEntries(Object.entries(pkg.dependencies).filter(([name]) => importedPackages.has(name) && !['expo','react','react-native','react-dom','react-native-web'].includes(name)).map(([name,version]) => [name,{ version }]));
const sourceHash=crypto.createHash('sha256').update(JSON.stringify(files)).digest('hex');
const snack = new Snack({ sdkVersion:'58.0.0', name:app === 'customer' ? 'عطاء' : 'عطاء — معاينة الإدارة', description:'Ataa synthetic preview; no real donations, OTP or backend connection. Canonical source: github.com/Ammar-Zuhair/Ataa ('+app+').', files, dependencies:deps, online:false, previewTimeout:1000 });
const timeout=setTimeout(()=>{ console.error('Snack request exceeded 55 seconds'); process.exit(1); },55000);
(async()=>{
  for (const file of [...Object.values(assetPaths), 'assets/OFL.txt']) {
    const response = await fetch(remote + file);
    if (!response.ok || !Buffer.from(await response.arrayBuffer()).equals(fs.readFileSync(path.join(root,file)))) {
      throw new Error(`Committed asset is not available from GitHub: ${app}/${file}; push app source before publishing`);
    }
  }
  const resolved = await snack.getStateAsync();
  const bad = Object.entries(resolved.dependencies).filter(([,value]) => value.error);
  if (bad.length || Object.keys(resolved.missingDependencies).length) throw new Error('Unresolved Snack dependencies: '+bad.map(([name]) => name).join(','));
  if (checkOnly) {
    clearTimeout(timeout);
    console.log(JSON.stringify({app,sourceCommit,files:Object.keys(files).length,assetsVerified:4,dependenciesResolved:true,published:false}));
    process.exit(0);
  }
  const result = await snack.saveAsync({ ignoreUser:true });
  const launch = parseRuntimeUrl(result.url);
  if (!launch || launch.channel || launch.snack !== result.id || launch.sdkVersion !== '58.0.0') throw new Error('Expected a saved-snapshot URL without a live channel');
  clearTimeout(timeout);
  const output={ app, sdk:'58.0.0', ...result, sourceCommit, sourceHash, assetSources, assetLicenseUrl:remote+'assets/OFL.txt', assetStrategy:'URI objects; no binary require() or Snack ASSET files', publishedFromBranch:execFileSync('git',['branch','--show-current'],{cwd:repository,encoding:'utf8'}).trim(), dependencies:resolved.dependencies, missingDependencies:resolved.missingDependencies, sourceFiles:Object.keys(files), createdAt:new Date().toISOString(), userAuthorization:'2026-12-05: explicit approval to publish the preview code and required assets to Expo Snack' };
  const record=path.join(repository, 'docs/review/expo/snack-'+app+'.json');
  if(fs.existsSync(record)) output.supersedesSnapshot=JSON.parse(fs.readFileSync(record,'utf8')).id;
  fs.writeFileSync(record,JSON.stringify(output,null,2)+'\n');
  console.log(JSON.stringify({app,id:result.id,url:result.url,hashId:result.hashId}));
  process.exit(0);
})().catch(error=>{ clearTimeout(timeout); console.error(error.message); process.exit(1); });
