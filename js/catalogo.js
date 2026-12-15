/* =====================================================================
   CATÁLOGO DA SLEEPY MOON — é só editar este arquivo.
   ---------------------------------------------------------------------
   • Para mudar um preço: troque o número em  preco  (use ponto: 89.90)
   • Estoque: em  tamanhos , o número é quantas peças há (0 = esgotado)
   • Para tirar uma peça do site: apague o bloco { ... } dela
   • Para colocar a foto: salve a foto na pasta  img/  e escreva o nome
     em  foto  (ex.: foto: "img/baby-doll-lua.jpg"). Uma segunda foto
     opcional vai em  foto2  (aparece ao passar o mouse / tocar na foto).
   ===================================================================== */

const LOJA = {
  nome: "Sleepy Moon",
  // WhatsApp da loja: 55 + DDD + número, só números.
  whatsapp: "5515991655053",
  instagram: "usesleepymoon",
  regiao: "Sorocaba e Região",
  parcelas: 6,
  // Acréscimo do cartão em 6x (da planilha: 20,31%). Use 0 se for sem juros.
  acrescimo6x: 0.2031,
  // Frete: entrega local com valor fixo; outras cidades pelos Correios (Melhor Envio)
  freteLocal: 15,
  freteUrl: "/.netlify/functions/frete",
  // Pix: o site gera o QR Code e o "copia e cola" com o valor do pedido.
  // Chave de celular sempre com +55 na frente. Nome até 25 letras, cidade até 15.
  pix: { chave: "+5515991655053", nome: "Beatriz Baltazar Costa", cidade: "Sorocaba" },
  // Aviso que aparece em cima das peças. Deixe "" quando colocar as peças reais.
  aviso: "",
};

const CATEGORIAS = [
  { id: "baby-doll", nome: "Baby dolls" },
  { id: "cropped", nome: "Croppeds" },
  { id: "americano", nome: "Americanos" },
  { id: "manga-comprida", nome: "Manga comprida" },
  { id: "infantil", nome: "Infantis" },
];

/* Estoque e preços vindos da planilha "Sleepy Moon — Lista de compras" (abas Pedido 1 e Pedido 2).
   Em  tamanhos , o número é quantas peças há naquele tamanho (0 = esgotado; aparece riscado).
   Em  precos , um preço diferente para algum tamanho (ex.: GG mais caro). */
const PRODUTOS = [
  // ---------- BABY DOLLS ----------
  {
    id: "baby-doll-ursinhos",
    nome: "Baby doll Ursinha Laço & Borboleta",
    categoria: "baby-doll",
    preco: 69.9,
    descricao: "Alcinha com estampa de ursinhas, laços e borboletas. Plus size.",
    foto: "img/baby-doll-ursinhos.jpg",
    tamanhos: { XG: 1 },
    selo: "Plus size",
  },
  {
    id: "baby-doll-poa",
    nome: "Baby doll Poá Rosa",
    categoria: "baby-doll",
    preco: 64.9,
    descricao: "Alcinha preta com bolinhas rosa, botões e acabamento de ondinha.",
    foto: "img/baby-doll-poa.jpg",
    tamanhos: { P: 1 },
  },
  {
    id: "baby-doll-xadrez-coracoes",
    nome: "Baby doll Corações Rabiscados",
    categoria: "baby-doll",
    preco: 64.9,
    descricao: "Xadrez rosa com corações desenhados, botões e ondinha.",
    foto: "img/baby-doll-xadrez-coracoes.jpg",
    tamanhos: { M: 1 },
  },
  {
    id: "baby-doll-listrado-rosa",
    nome: "Baby doll Listras Rosa Pastel",
    categoria: "baby-doll",
    preco: 64.9,
    descricao: "Listras rosa e branco, botões e acabamento de ondinha.",
    foto: "img/baby-doll-listrado-rosa.jpg",
    tamanhos: { M: 1 },
  },
  {
    id: "baby-doll-coracoes",
    nome: "Baby doll Corações Off White",
    categoria: "baby-doll",
    preco: 64.9,
    descricao: "Fundo off white com coraçõezinhos pink e botões na frente.",
    foto: "img/baby-doll-coracoes.jpg",
    tamanhos: { M: 1 },
  },
  {
    id: "baby-doll-argyle-coracoes",
    nome: "Baby doll Xadrez do Amor",
    categoria: "baby-doll",
    preco: 64.9,
    descricao: "Losangos rosa com coraçõezinhos, botões e ondinha.",
    foto: "img/baby-doll-argyle-coracoes.jpg",
    tamanhos: { G: 1 },
  },
  {
    id: "baby-doll-gatinha-xadrez",
    nome: "Baby doll Gatinha Xadrez",
    categoria: "baby-doll",
    preco: 59.9,
    descricao: "Xadrez rosa com gatinhas e laços, botões e ondinha.",
    foto: "img/baby-doll-gatinha-xadrez.jpg",
    tamanhos: { P: 1, M: 0 },
  },
  {
    id: "baby-doll-estrelas-azul",
    nome: "Baby doll Estrelas Azul",
    categoria: "baby-doll",
    preco: 59.9,
    descricao: "Fundo branco com estrelas azuis, botões e acabamento de ondinha.",
    foto: "img/baby-doll-estrelas-azul.jpg",
    tamanhos: { P: 1, M: 0 },
  },
  {
    id: "baby-doll-love-chocolate",
    nome: "Baby doll Love Chocolate",
    categoria: "baby-doll",
    preco: 59.9,
    descricao: "Corações rosados sobre fundo chocolate, botões e ondinha.",
    foto: "img/baby-doll-love-chocolate.jpg",
    tamanhos: { P: 0, M: 1, G: 0 },
  },
  {
    id: "baby-doll-lacos",
    nome: "Baby doll Laço & Coração",
    categoria: "baby-doll",
    preco: 59.9,
    descricao: "Listras rosa e branco com laços e coraçõezinhos, botões na frente.",
    foto: "img/baby-doll-lacos.jpg",
    tamanhos: { P: 0, M: 0, G: 0 },
  },

  // ---------- CROPPEDS ----------
  {
    id: "cropped-xadrez-lacos",
    nome: "Cropped Laço & Xadrez",
    categoria: "cropped",
    preco: 54.9,
    descricao: "Xadrez rosa com laços e coraçõezinhos, acabamento de ondinha.",
    foto: "img/cropped-xadrez-lacos.jpg",
    tamanhos: { P: 1, M: 1, G: 1 },
  },
  {
    id: "cropped-gatinhas",
    nome: "Cropped Gatinha Laço",
    categoria: "cropped",
    preco: 54.9,
    descricao: "Listras pretas com gatinhas e laços rosa, acabamento de ondinha.",
    foto: "img/cropped-gatinhas.jpg",
    foto2: "img/cropped-gatinhas-2.jpg",
    tamanhos: { M: 1 },
  },
  {
    id: "cropped-coracoes-fundo-preto",
    nome: "Cropped Corações Fundo Preto",
    categoria: "cropped",
    preco: 49.9,
    descricao: "Corações desenhados sobre fundo preto, acabamento de ondinha.",
    foto: "img/cropped-coracoes-fundo-preto.jpg",
    tamanhos: { P: 1, M: 1, G: 1 },
  },
  {
    id: "cropped-lua-estrelas",
    nome: "Cropped Lua e Estrelas",
    categoria: "cropped",
    preco: 49.9,
    descricao: "Lua e estrelas sobre fundo azul escuro, acabamento de ondinha.",
    foto: "img/cropped-lua-estrelas.jpg",
    tamanhos: { P: 1, M: 0 },
  },
  {
    id: "cropped-gatinha-coracao-onca",
    nome: "Cropped Gatinha Coração Onça",
    categoria: "cropped",
    preco: 44.9,
    descricao: "Blusinha branca com gatinha de laço oncinha e short rosé estampado, com ondinha.",
    foto: "img/cropped-gatinha-coracao-onca.jpg",
    tamanhos: { P: 1, M: 1, G: 1 },
  },
  {
    id: "cropped-love-chocolate",
    nome: "Cropped Love Chocolate",
    categoria: "cropped",
    preco: 44.9,
    descricao: "Corações rosê sobre fundo chocolate, acabamento de ondinha.",
    foto: "img/cropped-love-chocolate.jpg",
    tamanhos: { P: 1, M: 0 },
  },

  // ---------- AMERICANOS ----------
  {
    id: "americano-pink",
    nome: "Americano Pink",
    categoria: "americano",
    preco: 99.9,
    descricao: "Pink com debrum e botões pretos. GG plus size.",
    foto: "img/americano-pink.jpg",
    tamanhos: { G: 1, GG: 1 },
    precos: { GG: 109.9 },
  },
  {
    id: "americano-preto",
    nome: "Americano Preto",
    categoria: "americano",
    preco: 99.9,
    descricao: "Preto com debrum e botões brancos.",
    foto: "img/americano-preto.jpg",
    tamanhos: { P: 1, M: 0 },
  },
  {
    id: "americano-verde-oliva",
    nome: "Americano Verde Oliva",
    categoria: "americano",
    preco: 99.9,
    descricao: "Verde oliva com debrum e botões brancos.",
    foto: "img/americano-verde-oliva.jpg",
    tamanhos: { M: 1 },
  },
  {
    id: "americano-verde-agua",
    nome: "Americano Verde Claro",
    categoria: "americano",
    preco: 99.9,
    descricao: "Verde claro com debrum e botões brancos.",
    foto: "img/americano-verde-agua.jpg",
    tamanhos: { G: 1 },
  },
  {
    id: "americano-listrado-rosa",
    nome: "Americano Listras Rosa & Bege",
    categoria: "americano",
    preco: 114.9,
    descricao: "Camisa com gola e botões, short com debrum. Plus size.",
    foto: "img/americano-listrado-rosa.jpg",
    tamanhos: { XG: 1 },
    selo: "Plus size",
  },

  // ---------- MANGA COMPRIDA ----------
  {
    id: "pijama-manga-comprida",
    nome: "Pijama Manga Comprida",
    categoria: "manga-comprida",
    preco: 79.9,
    descricao: "Blusa de manga comprida e short, listras rosa e branco.",
    foto: "img/pijama-manga-comprida.jpg",
    tamanhos: { M: 1 },
  },

  // ---------- INFANTIS (R$ 34,90 levando junto com um pijama adulto) ----------
  {
    id: "infantil-bob-esponja",
    nome: "Baby doll infantil Bob Esponja",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Estampa amarela, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-bob-esponja.jpg",
    tamanhos: { "6 anos": 1 },
  },
  {
    id: "infantil-vaquinha",
    nome: "Baby doll infantil Vaquinha",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Vaquinhas sobre fundo malhado, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-vaquinha.jpg",
    tamanhos: { "6 anos": 1 },
  },
  {
    id: "infantil-mickey",
    nome: "Baby doll infantil Mickey",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Estampa sobre fundo preto, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-mickey.jpg",
    tamanhos: { "6 anos": 1 },
  },
  {
    id: "infantil-ursinho",
    nome: "Baby doll infantil Ursinho",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Ursinhos, nuvens e estrelas sobre fundo off white, alcinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-ursinho.jpg",
    tamanhos: { "8 anos": 1 },
  },
  {
    id: "infantil-teddy-bear",
    nome: "Baby doll infantil Teddy Bear",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Ursinhos de pelúcia sobre fundo rosê, alcinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-teddy-bear.jpg",
    tamanhos: { "8 anos": 1 },
  },
  {
    id: "infantil-pooh",
    nome: "Baby doll infantil Pooh",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Xadrez azul e amarelo com o Pooh e a turma, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-pooh.jpg",
    tamanhos: { "8 anos": 1 },
  },
  {
    id: "infantil-minnie",
    nome: "Baby doll infantil Minnie",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Estampa sobre fundo rosa, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-minnie.jpg",
    tamanhos: { "10 anos": 1 },
  },
  {
    id: "infantil-hello-kitty",
    nome: "Baby doll infantil Hello Kitty",
    categoria: "infantil",
    preco: 39.9,
    precoCombo: 34.9, // preço levando junto com um pijama adulto
    descricao: "Estampa sobre fundo branco, alcinha com ondinha. R$ 34,90 levando junto com um pijama adulto.",
    foto: "img/infantil-hello-kitty.jpg",
    tamanhos: { "10 anos": 1 },
  },
];

/* Tabela de medidas (aparece no botão "Tabela de medidas") */
const MEDIDAS = {
  adulto: [
    { tam: "P", veste: "veste 36 a 38" },
    { tam: "M", veste: "veste 40 a 42" },
    { tam: "G", veste: "veste 44 a 46" },
    { tam: "GG", veste: "plus size" },
    { tam: "XG", veste: "plus size" },
  ],
  infantil: ["6 anos", "8 anos", "10 anos"],
};
