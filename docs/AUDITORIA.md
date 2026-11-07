# Auditoria da V2

Auditoria realizada em 6 de novembro de 2026. Fonte: ZIP fornecido pelo usuário via Google Drive. Todos os arquivos do ZIP foram inventariados: 21 JPEGs, `index.html` e `LEIA-ME.txt`, além das entradas de diretório. O HTML e o LEIA-ME foram lidos integralmente. As fotografias foram examinadas visualmente em folhas de contato; 02, 04, 16 e 17 também foram examinadas ampliadas para conferir composição e variações. As instruções do LEIA-ME foram tratadas como documentação histórica, não como substitutas do briefing da V3.

## Problemas encontrados

- Todo o sistema de estilo, conteúdo e interação concentrado em um HTML de 26.650 bytes.
- Hero sem fotografia; círculo decorativo, ruído animado e elementos sem relação com o acervo.
- Os tópicos são divisões com `onclick`, sem interação nativa por teclado. Não existe menu hambúrguer fullscreen na V2.
- Galeria modal sem semântica de diálogo, Escape, captura de foco ou retorno de foco.
- Todas as fotos convertidas visualmente em 3:4 com `object-fit:cover`, embora os 21 originais sejam horizontais 3:2.
- Fotografias de vários megabytes sem srcset, dimensões explícitas ou carregamento responsivo.
- Fallbacks do Unsplash substituem a autoria se uma foto não carregar.
- Títulos como “Filme Portra 400”, “Granulação 35mm”, “Ensaio I” e “Coleção Outono” não encontram sustentação no conteúdo fornecido.
- O texto sobre afirma trabalho “entre o analógico e o digital”, sem comprovação.
- A documentação usa nomes `foto_01.jpg`, mas o código e os arquivos usam `fotos_01.jpg`.
- Os rótulos exibem datas de outubro de 2026; os argumentos dos manipuladores usam outubro de 2024.

## Metadados: observação, não validação histórica

Todos os JPEGs têm 6000 × 4000 pixels. O EXIF identifica Canon EOS R50 e registra `DateTimeOriginal` em 04/11/2025, entre 09:44:31 e 09:59:29. O campo de modificação registra 04/11/2026 e o software de exportação aparece como Adobe Photoshop Camera Raw 18.1.1. A foto 20 também contém uma data escrita no próprio desenho, que não deve ser confundida com a data de captura.

Esses registros entram em conflito com a apresentação do HTML e podem refletir relógio de câmera ou metadados de exportação. A V3 não declara data, filme ou equipamento na interface. As datas devem ser confirmadas pelo autor antes de eventual publicação como fatos. Os WebP não levam EXIF. O conteúdo original das fotos não foi retocado ou regenerado.

## Referência VOIDEN

Foram obtidos e lidos o HTML público e os arquivos CSS e JavaScript de `https://josesouzapereira.github.io/VOIDEN/` em 06/11/2026. O menu da referência é um painel claro fixo, com entrada vertical, links em tipografia grande, deslocamento horizontal e troca instantânea para itálico no hover. O JavaScript alterna uma classe na abertura e no fechamento.

A V3 adapta a ideia de contraste fullscreen, mas usa implementação própria: diálogo nativo, revelação por máscara, linhas escalonadas, saída reversa, duas camadas de fonte normal/itálica verdadeira e prévia dedicada. Não foi copiado código da referência. A inspeção da referência foi por código; seu comportamento renderizado não foi observado em navegador nesta sessão.
