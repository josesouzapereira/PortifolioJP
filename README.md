# JOSÉ PIETRO® — O arquivo do olhar / V3

Portfólio estático em português brasileiro. HTML, CSS e módulos JavaScript, empacotados com esbuild em um único `js/site.js` (inclui GSAP e Lenis; sem CDN e sem servidor). Com `prefers-reduced-motion` ativo, a camada de movimento nem é carregada. As 21 fotografias originais estão representadas, sem geração por IA, recorte ou filtros de apresentação. Os títulos são editoriais.

## Executar localmente

Abra index.html diretamente no navegador. Para testar por HTTP, use Python 3:

```sh
cd jose-pietro-v3
python -m http.server 8000
```

No modo HTTP, abra http://localhost:8000.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie o conteúdo desta pasta para a raiz do repositório, incluindo `.nojekyll`. Não envie `node_modules`.
3. Em **Settings → Pages → Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch que contém os arquivos, normalmente `main`, e a pasta **/(root)**; salve.
5. Aguarde o GitHub informar a URL e abra-a. Os caminhos relativos funcionam em `https://usuario.github.io/repositorio/`.
6. Verifique o roteiro em `docs/QA.md`, especialmente em um celular real, antes de divulgar.

Não há servidor de aplicação, variáveis secretas ou banco de dados. As coleções usam fragmentos, como `#colecao/atmosferas`; não exigem regras de redirecionamento. `arquivo.html` oferece as 21 fotos sem JavaScript.

Depois de editar qualquer arquivo em `js/`, rode `npm run build` para regenerar `js/site.js` (o arquivo gerado é versionado para o GitHub Pages servir direto da raiz). `npm run dev` recompila a cada alteração.

## Editar conteúdo

- `js/data.js`: fotografias, descrições alternativas, coleções, ordem, textos e contato.
- `index.html`: estrutura e texto editorial da página inicial. O texto sobre e o contato são sincronizados de `data.js` quando o JavaScript está ativo. Atualize também os equivalentes HTML para manter a versão sem JavaScript coerente.
- `css/style.css`: sistema visual, estados, composições e adaptações mobile.
- `js/app.js`: menu, roteamento e galeria ampliada.
- `js/dialogs.js`: ciclo dos diálogos, bloqueio de rolagem e retorno de foco.
- `js/motion.js`: revelações, progresso e cursor contextual.
- `js/scroll-fx.js`: scroll suave (Lenis), letreiros guiados pela velocidade do scroll, títulos revelados por palavra, galeria horizontal fixa (`#sequencia`) e animações com ScrollTrigger. Sem JS ou com movimento reduzido, a galeria vira um carrossel horizontal nativo com snap.
- `js/intro.js`: preloader e coreografia de entrada do hero (mesa de luz) (1ª visita da sessão; a classe `intro` vem de um script inline no `<head>`).
- `js/cursor.js`: anel de cursor com estados e botões magnéticos (só mouse/trackpad).
- `js/flip.js`: transição da miniatura até o lightbox (e de volta).
- `js/hero-gl.js`: transição WebGL (displacement + RGB split) entre coleções no hero; sem WebGL, cai no wipe em CSS.

O Instagram foi preservado da V2: `https://www.instagram.com/pietro.archive`. `site.email` está vazio porque nenhum e-mail foi fornecido. Ao preencher, o link aparece automaticamente. Nenhuma data de captura é exibida; veja a divergência de metadados em `docs/AUDITORIA.md`.

## Adicionar fotografias

1. Faça uma cópia dos originais fora da pasta pública. Mantenha esses originais como arquivo mestre.
2. Para seguir o pipeline existente, nomeie o JPEG como `fotos_22.jpg`, por exemplo.
3. Instale Pillow em um ambiente Python apropriado e execute `python scripts/optimize.py /caminho/dos/jpeg`. O script usa o perfil ICC quando presente, exporta sRGB e não aplica recortes. Requer Pillow com suporte a WebP e ImageCms.
4. Cadastre ID, título editorial e alt em `records` de `js/data.js`, e dimensões reais na criação do registro. As 21 imagens atuais têm 6000 × 4000; revise essa lógica caso acrescente fotos de outra proporção.
5. Inclua o ID em uma coleção, revise o layout e regenere o arquivo sem JavaScript com `node scripts/fallback.mjs`.
6. Atualize os totais editoriais do HTML/menu e as asserções de contagem em `scripts/check.mjs` se o acervo crescer. Os cinco arquivos adicionais mencionados no briefing não foram recebidos.

## Verificações técnicas

Node 20 ou superior é necessário apenas para testes e manutenção:

```sh
npm ci
npm run check
npm test
node tests/interactions.test.mjs
```

A última forma apresenta os subtestes individualmente. `jsdom` é uma dependência somente de desenvolvimento. Esses testes simulam DOM e eventos: não equivalem a testes em Chrome, Safari, Firefox ou dispositivos físicos.

## Entrega e limites

Leia `docs/RELATORIO.md`, `docs/CURADORIA.md` e `docs/QA.md`. A implementação e os testes de integridade/lógica estão concluídos. A revisão visual e funcional em navegador real não foi executada por indisponibilidade da ferramenta de navegador no ambiente de trabalho. Não foram medidos Lighthouse, Core Web Vitals, FPS ou acessibilidade por leitor de tela. Não houve publicação no GitHub Pages. Uma distribuição privada no Sites está sendo preparada; a URL e o estado confirmado serão informados na conversa.

Fotografias: autoria atribuída a José Pietro conforme o projeto fornecido. Desenhos e objetos retratados não são apresentados como criações de José. Archivo é distribuída sob SIL Open Font License; licença incluída em `assets/fonts/OFL.txt`.
