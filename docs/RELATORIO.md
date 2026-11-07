# Relatório de entrega — V3

## Resultado implementado

O arquivo do olhar passa a organizar o portfólio como uma publicação fotográfica: abertura com a imagem 04 inteira, nome monumental, manifesto em linhas, índice com prévias, cinco coleções em composições próprias, apresentação pessoal e contato real.

A cor de assinatura aparece em progresso, foco e estados de interação. A base é #080808 / #EEEDE7, com #858585 como tom secundário no fundo escuro. Archivo 900 e Archivo Italic 800 são arquivos locais licenciados. A transição tipográfica cruza duas camadas reais de fonte com máscara, opacidade e deslocamento; não consiste em trocar `font-style` instantaneamente. Os textos auxiliares usam fonte monoespaçada do sistema.

O movimento é organizado em três gestos: revelar, aproximar e deslocar. O menu entra por máscara, revela opções com intervalo e sai em ordem reversa. As linhas do manifesto entram conforme a leitura. O cursor é um indicador complementar sobre fotografias, sem esconder o cursor nativo. Não há ruído animado, filtros aplicados às fotos, scroll artificial ou parallax que corte imagens. Redução de movimento desativa animações e cursor contextual.

O menu usa diálogo nativo, foco inicial, ciclo de Tab, Escape, restauração de foco e posição de rolagem. Mouse e foco atualizam a prévia. No touch, o primeiro toque seleciona; o segundo abre, ou o usuário utiliza “Abrir coleção”. O lightbox usa setas, botões com limites e gesto horizontal; uma coleção de uma foto desabilita ambos os sentidos. As coleções têm URLs com fragmentos e navegação voltar/avançar do navegador.

O site é estático e não exige instalação para servir. O único pacote JavaScript de terceiros é jsdom, usado exclusivamente nos testes de desenvolvimento. Os arquivos de execução usam apenas APIs nativas.

## Imagens e peso medido

| Conjunto | Bytes | Observação |
|---|---:|---|
| 21 JPEGs originais | 78.352.203 | 6000 × 4000 cada |
| 21 WebP de 480 px | 559.414 | Prévia / telas pequenas |
| 21 WebP de 960 px | 1.725.478 | Conteúdo intermediário |
| 21 WebP de 1600 px | 4.075.818 | Fotografias maiores |
| 21 WebP de 2400 px | 12.967.510 | Ampliação / alta densidade |
| Todas as 84 variantes | 19.328.220 | Redução de 75,33% frente aos JPEGs |

Esses números descrevem arquivos, não o tráfego de uma visita. O navegador seleciona variantes por srcset/sizes. O hero tem prioridade alta, sem lazy loading; imagens posteriores usam carregamento preguiçoso. As fontes são locais; apenas a fonte principal é pré-carregada. Não há requisições a bibliotecas ou bancos externos de imagem. AVIF não foi adicionado: WebP já oferece a redução medida sem acrescentar outro conjunto e pipeline.

Cada foto mantém o quadro inteiro e a proporção. A exportação faz redimensionamento, compressão WebP e conversão de perfil para sRGB quando necessário. Não houve retoque, preenchimento generativo ou geração de fotografia. Os originais devem permanecer como arquivo mestre; não estão duplicados na distribuição web.

## Verificação e limites

Foram executadas verificações de sintaxe, integridade, decodificação dos 84 WebP e testes de interação em DOM simulado. Consulte `QA.md` para o escopo exato.

A ferramenta de navegador `cua_repl.js` não estava disponível. A habilidade Sites exige nesse caso: “If cua_repl.js is unavailable, skip browser QA: do not start a preview server, install a browser, or improvise another browser-control path.” Fonte: skill://plugin_connector_1p_689987207de08191979cf68eca2941c6/sites/SKILL.md. Por isso, não foi iniciado servidor de prévia nem instalado navegador alternativo. Os helpers locais de publicação Sites também não estavam instalados. A distribuição privada está sendo preparada por Git e empacotamento estático, usando as ferramentas nativas de Sites. O ZIP portável não contém identidade de hospedagem. A publicação no GitHub Pages está documentada.

## Pendências reais

1. Executar revisão visual e testes funcionais em navegador real, desktop e celular, antes de considerar o aceite final de qualidade.
2. Medir desempenho real e acessibilidade assistiva: Lighthouse, Web Vitals, leitor de tela e hardware intermediário não foram testados.
3. Confirmar datas de captura apenas se desejar exibi-las; os metadados divergem dos textos da V2.
4. Fornecer e-mail se desejar um segundo canal. Instagram preservado da fonte, sem verificação de posse ou resposta externa.
5. As cinco fotografias adicionais dependem de envio pelo autor.

A URL e o resultado da publicação privada serão confirmados na conversa. A publicação não comprova validação visual em dispositivos reais.
