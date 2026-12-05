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
for (const file of [...Object.values(assetPaths), 'assets/OFL.txt', 'App.tsx', 'src/ui.tsx', 'src/tokens.json', 'src/fixtures.json', 'src/screens.json']) {
  const committed = execFileSync('git', ['show', `${sourceCommit}:${app}/${file}`], { cwd:repository, maxBuffer:4*1024*1024 });
  if (!committed.equals(fs.readFileSync(path.join(root,file)))) throw new Error(`Commit app changes before publication: ${app}/${file}`);
}
const ts = require(path.join(root, 'node_modules/typescript'));
const files = {};
for (const file of ['App.tsx','src/ui.tsx']) {
  let source = fs.readFileSync(path.join(root,file),'utf8').replace(/(['"]\.\/[^'"]+)\.json(['"])/g,'$1$2');
  if (file === 'src/ui.tsx') {
    // Snack live sessions only recognize ~asset uploads as require()-able binaries.
    // URI sources work in both saved snapshots and sessions without parsing binaries as code.
    for (const [key,asset] of Object.entries(assetPaths)) {
      const expression = `require('../${asset}')`;
      if (source.split(expression).length !== 2) throw new Error(`Expected one ${asset} reference`);
      source = source.replace(expression, `assetSources.${key}`);
    }
    source = "import assetSources from './assets';\n" + source;
  }
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React } });
  files[file.replace(/\.tsx$/,'.js')] = { type:'CODE', contents:compiled.outputText };
}
for (const file of ['src/tokens.json','src/fixtures.json','src/screens.json']) {
  files[file.replace(/\.json$/,'.js')] = { type:'CODE', contents:'export default '+fs.readFileSync(path.join(root,file),'utf8')+';\n' };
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
const snack = new Snack({ sdkVersion:'58.0.0', name:app === 'customer' ? 'عطاء — معاينة العميل' : 'عطاء — معاينة الإدارة', description:'Ataa synthetic preview; no real donations, OTP or backend connection. Canonical source: github.com/Ammar-Zuhair/Ataa ('+app+').', files, dependencies:deps, online:false, previewTimeout:1000 });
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
