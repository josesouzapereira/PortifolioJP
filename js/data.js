// Fonte única do conteúdo. Nomes abaixo são títulos editoriais, não nomes de ensaios.
export const site = {
  name: 'José Pietro', instagram: 'https://www.instagram.com/pietro.archives',
  instagramLabel: '@pietro.archives', email: '',
  about: 'Sou José Pietro. Encontro na fotografia uma forma de observar o que acontece ao redor — os gestos espontâneos, a luz que muda, as pessoas e os lugares que carregam histórias.'
};
const records = [
  [1, 'Entre copas', 'Palmeiras sob um céu azul, com telhados na borda inferior.'],
  [2, 'Uma abertura', 'Abertura circular em uma superfície azul, com uma construção clara e desfocada ao fundo.'],
  [3, 'Do lado de fora', 'Árvores floridas diante de uma construção com janelas e pilares amarelos.'],
  [4, 'Estar aqui', 'Sombras de duas pessoas sobre o piso iluminado pelo sol; uma segura uma câmera.'],
  [5, 'Quase céu', 'Copa verde de uma árvore ocupando a parte inferior esquerda de um céu azul.'],
  [6, 'Encontro de planos', 'Copa de árvore à esquerda e fachada clara à direita, separadas pelo céu azul.'],
  [7, 'Entre bandeiras', 'Mastros com bandeiras, árvores floridas e construções em um espaço aberto.'],
  [8, 'Figuras na janela', 'Recortes de esqueletos, morcegos e uma abóbora colados em uma janela.'],
  [9, 'Do outro lado do vidro', 'Fantasmas e morcegos de papel sobre um vidro com reflexos de luz.'],
  [10, 'Árvore de papel', 'Tronco e galhos feitos de papel amassado, com folhas verdes e personagens desenhados.'],
  [11, 'Parede de imagens', 'Desenhos pendurados diante de uma parede vazada, vista em perspectiva.'],
  [12, 'Peças reunidas', 'Modelos de robôs vermelhos, brancos e pretos em uma prateleira.'],
  [13, 'Outra distância', 'Estrutura de madeira com modelos de robôs e peças de montagem em diferentes níveis.'],
  [14, 'Território de montar', 'Mesa de robótica com um campo ilustrado, pequenas construções e gaveteiros ao fundo.'],
  [15, 'Objetos de memória', 'Prateleira de madeira com medalhas, troféus e peças coloridas, vista de baixo.'],
  [16, 'Repetição I', 'Troféus montados com peças coloridas acima de medalhas com fitas azuis, em perspectiva.'],
  [17, 'Repetição II', 'Outra vista da sequência de troféus coloridos e medalhas na prateleira de madeira.'],
  [18, 'Um lugar por dentro', 'Interior de uma sala com mesas, gaveteiros verdes e azuis, medalhas e troféus.'],
  [19, 'Amarelo em movimento', 'Pequeno veículo de montagem com rodas amarelas e componentes eletrônicos sobre uma mesa.'],
  [20, 'Paisagem desenhada', 'Desenho de casas coloridas, um morro e uma figura de braços abertos, pendurado diante de uma parede vazada.'],
  [21, 'Flores suspensas', 'Desenho de tulipas vermelhas pendurado diante de uma parede vazada, ao lado de outro desenho.']
];
export const photos = records.map(([id,title,alt])=>({id,title,alt,width:6000,height:4000,original:`fotos_${String(id).padStart(2,'0')}.jpg`}));
export const collections = [
 {id:'presencas',name:'Presenças',number:'01',cover:4,photos:[4],theme:'presence',description:'O corpo também permanece quando vira sombra.',note:'Um gesto. Duas silhuetas. A luz registra quem está ali.'},
 {id:'lugares',name:'Lugares',number:'02',cover:7,photos:[7,3,18],theme:'places',description:'De fora para dentro, o espaço ganha outra medida.',note:'Fachadas, árvores e interiores. Um percurso entre o aberto e o construído.'},
 {id:'materia',name:'Matéria',number:'03',cover:19,photos:[19,12,13,14,15,16,17],theme:'matter',description:'Peças, superfícies e coisas que guardam gestos.',note:'Aproximações e repetições. Objetos construídos, observados em diferentes distâncias.'},
 {id:'imaginario',name:'Imaginário',number:'04',cover:21,photos:[11,20,21,8,9,10],theme:'imaginary',description:'Imagens dentro de imagens. Um olhar sobre outros olhares.',note:'Desenhos, recortes e papel. A fotografia encontra aquilo que outras mãos imaginaram.'},
 {id:'atmosferas',name:'Atmosferas',number:'05',cover:2,photos:[2,1,5,6],theme:'atmosphere',description:'O intervalo entre a luz, a cor e o silêncio.',note:'O azul atravessa a sequência. Entre copas e superfícies, a luz muda de forma.'}
];
export const photoById = id => photos.find(p=>p.id===Number(id));
export const collectionById = id => collections.find(c=>c.id===id);
export const imagePath = (id,width=960) => `assets/photos/fotos_${String(id).padStart(2,'0')}-${width}.webp`;
export const imageSet = id => [480,960,1600,2400].map(w=>`${imagePath(id,w)} ${w}w`).join(', ');
