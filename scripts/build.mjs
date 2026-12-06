// Empacota js/main.js em js/site.js (IIFE minificado, sem módulos ES: funciona também via file://).
// O arquivo gerado é versionado de propósito: o GitHub Pages serve direto da raiz, sem etapa de build.
import {build, context} from 'esbuild';
const options = {
  entryPoints: [new URL('../js/main.js', import.meta.url).pathname],
  outfile: new URL('../js/site.js', import.meta.url).pathname,
  bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
  banner: {js: '// Gerado por npm run build (esbuild). Edite os arquivos em js/, não este.'},
  logLevel: 'info'
};
if (process.argv.includes('--watch')) { await (await context(options)).watch(); }
else { await build(options); }
