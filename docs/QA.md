# QA — testes efetivamente executados

Data: 06/11/2026. Ambiente: Linux gerenciado. Não houve navegador disponível para execução visual; os testes abaixo não substituem uma inspeção do site renderizado.

## Executados

- `node --check js/app.js`, `js/dialogs.js`, `js/motion.js`: sintaxe válida.
- `npm run check`: 21 registros; cinco coleções; todas as fotos atribuídas uma única vez; capas pertencem às coleções; descrições alternativas; 84 arquivos responsivos; referências de HTML/CSS existentes; IDs únicos.
- `node scripts/fallback.mjs`: versão sem JavaScript gerada com 21 fotos.
- `npm test`: execução do arquivo de testes concluída sem falha.
- `node tests/interactions.test.mjs`: 11 cenários, mais o teste agrupador, total 12 aprovados e zero falhas. Menu abre e bloqueia a rolagem; foco atualiza a prévia; Tab circula; cancelamento fecha e restaura foco/posição; touch seleciona e navega; cinco rotas renderizam seus conjuntos; lightbox responde às setas e limites; coleção unitária desativa navegação; rota inválida retorna ao arquivo; imagem quebrada produz mensagem; fechamento animado conserva bloqueio até terminar.
- Pillow: os 84 WebP foram abertos e decodificados. Dimensões conferidas em 480×320, 960×640, 1600×1067 e 2400×1600; arredondamento de um pixel em 1600 px é esperado. Ausência de EXIF verificada nos derivados.
- Medição de bytes dos originais e variantes: dados em `image-sizes.json`.
- Leitura integral do HTML e LEIA-ME da V2, inspeção visual das 21 fotos nas folhas de contato e ampliação de quatro imagens para decisões de composição.
- Leitura do HTML/CSS/JS públicos da referência VOIDEN; sem observação em navegador.

O teste jsdom fornece substitutos para diálogo nativo, media queries e rolagem. Ele verifica o código da aplicação e eventos simulados, não comprova o comportamento nativo do navegador, desenho de layout, enquadramento em tela, carregamento HTTP, foco assistivo ou execução de animação.

## Ainda não executados — roteiro para aceite

| Área | Verificação em navegador real |
|---|---|
| Desktop | Chrome/Firefox/Safari, 1440×900 e 1920×1080; nome inteiro, fotos sem recorte, ausência de sobreposição |
| Mobile | 320, 375, 390 e 430 px; portrait/landscape; conteúdo legível e sem rolagem horizontal |
| Tablet | 768 e 1024 px; transição entre composições e menu |
| Menu | Abertura e saída completas; preview mouse/foco; primeiro e segundo toque; Escape; Tab/Shift+Tab; foco e scroll restaurados |
| Lightbox | Imagem inteira; setas/botões; limites; swipe; Escape; retorno ao botão de origem |
| Navegação | Abrir cada coleção diretamente pelo hash, atualizar página e usar Voltar/Avançar |
| Acessibilidade | VoiceOver/NVDA; zoom 200%/400%; contraste por ferramenta; redução de movimento do sistema |
| Rede | Servidor real, cache desativado, simulação de 4G; console e painel de rede sem erros; resolução selecionada por srcset |
| Performance | Lighthouse e Core Web Vitals; LCP/CLS/INP; memória e fluidez em hardware intermediário |
| Sem JS | `arquivo.html`, links das fotos ampliadas e Instagram |
| Publicação | GitHub Pages com subdiretório, caminhos relativos, atualização por cache |

Não há pontuação Lighthouse estimada. Não foram produzidas capturas de tela simulando validação de navegador.
