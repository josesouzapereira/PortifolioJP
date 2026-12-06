// Empacota js/main.js em js/site.js (IIFE minificado, sem módulos ES: funciona também via file://).
// O arquivo gerado é versionado de propósito: o GitHub Pages serve direto da raiz, sem etapa de build.
import {build, context} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const options = {
  entryPoints: [new URL('../js/main.js', import.meta.url).pathname],
  outfile: new URL('../js/site.js', import.meta.url).pathname,
  bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
  banner: {js: '// Gerado por npm run build (esbuild). Edite os arquivos em js/, não este.'},
  logLevel: 'info'
};
if (process.argv.includes('--watch')) { await (await context(options)).watch(); }
else { await build(options); }

// Cache-busting: o GitHub Pages deixa CSS/JS em cache; sem isto, quem já visitou vê HTML novo com CSS velho.
const root = new URL('../', import.meta.url).pathname;
const hash = file => createHash('sha1').update(readFileSync(root + file)).digest('hex').slice(0, 8);
const versions = {'css/style.css': hash('css/style.css'), 'js/site.js': hash('js/site.js')};
for (const page of ['index.html', 'arquivo.html']) {
  let html = readFileSync(root + page, 'utf8');
  for (const [file, v] of Object.entries(versions)) html = html.replace(new RegExp(file.replace('.', '\\.') + '(\\?v=[0-9a-f]+)?(?=")', 'g'), `${file}?v=${v}`);
  writeFileSync(root + page, html);
}
