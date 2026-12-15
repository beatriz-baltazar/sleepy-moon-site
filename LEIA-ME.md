# Site Sleepy Moon Pijamas

Vitrine com sacola: a cliente escolhe as peças e os tamanhos, vê o frete, preenche nome, entrega e pagamento, e o pedido chega pronto no seu WhatsApp.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `js/catalogo.js` | **O arquivo que você edita no dia a dia.** WhatsApp, frete local, peças, preços, estoque e tabela de medidas. |
| `img/` | Fotos das peças (verticais, 2:3). |
| `netlify/functions/frete.mjs` | Cotação de frete (Correios e transportadoras) pelo Melhor Envio. Aqui ficam o CEP de origem e o tamanho/peso da embalagem. |
| `netlify.toml` | Configuração do Netlify. Não precisa mexer. |
| `index.html`, `css/`, `js/app.js` | O site em si. Não precisa mexer. |

## Editando as peças (`js/catalogo.js`)

- `tamanhos: { P: 1, M: 0 }`: o número é a quantidade em estoque. `0` aparece riscado (esgotado).
- `precos: { GG: 109.9 }`: preço diferente para um tamanho.
- `precoCombo: 34.9`: preço do infantil quando vai junto com um pijama adulto.
- `foto: "img/nome.jpg"` e, se tiver, `foto2: "img/nome-2.jpg"`.
- `freteLocal: 15`: valor fixo da entrega em Sorocaba e região.

## Frete

Na sacola, a cliente escolhe:

- **Entrega em Sorocaba e região**: R$ 15,00 fixo.
- **Retirada (combinar)**: grátis.
- **Envio para outras cidades**: digita o CEP e o site mostra as 5 opções mais baratas, com preço e prazo (via Melhor Envio).

### Escolher as transportadoras
O site mostra todas as transportadoras que estão **ativas na sua conta do Melhor Envio** (Correios, Jadlog, Loggi, J&T e outras). Para tirar ou incluir uma, ative/desative no painel do Melhor Envio: o site acompanha sozinho, sem mexer no código.

Antes de deixar uma transportadora ativa, confira se ela atende Sorocaba e onde você teria que levar o pacote (algumas só aceitam postagem em agência própria).

Para mostrar só algumas, crie no Netlify a variável `MELHOR_ENVIO_SERVICOS` com os números dos serviços separados por vírgula (ex.: `1,2` = só PAC e SEDEX) e faça um novo deploy. Para mudar quantas opções aparecem, edite `MAX_OPCOES` em `netlify/functions/frete.mjs`.

Se a cotação falhar (sem internet, Melhor Envio fora do ar, chave vencida), o site avisa e deixa enviar o pedido com "frete a calcular pelo WhatsApp". A venda nunca fica travada.

Embalagem usada no cálculo (estimativa, por peça): **25 × 20 × 4 cm, 300 g**. Para ajustar, edite `EMBALAGEM` em `netlify/functions/frete.mjs`.

## Pix

Quando a cliente escolhe **Pix** e toca em enviar, o site mostra o **QR Code** e o código **Pix Copia e Cola** com o valor total (peças + frete). Depois ela toca em **"Já paguei, enviar pedido no WhatsApp"** e a mensagem chega com o valor pago e um **código do pedido** (ex.: `SMOUV3IL`). Esse código também aparece no comprovante do Pix em muitos bancos, o que ajuda a conferir.

- O site **não confirma** o pagamento sozinho: confira no app do banco antes de separar o pedido.
- Se o frete ficou "a calcular", o Pix sai só com o valor das peças.
- A chave, o nome e a cidade ficam em `js/catalogo.js`, no campo `pix`. Chave de celular sempre com `+55` na frente.

## Como colocar no ar (grátis)

A cotação do frete precisa de uma parte que roda no Netlify (Functions). **Ela não funciona quando o site é publicado arrastando a pasta no Netlify Drop**: nesse caso o site abre normalmente, mas o frete para outras cidades fica "a calcular pelo WhatsApp". Para o frete funcionar, publique pelo GitHub:

### 1. Subir os arquivos para o GitHub
1. Crie uma conta grátis em https://github.com.
2. Clique em **New repository**, dê o nome `sleepy-moon-site`, marque **Private** e crie.
3. Clique em **uploading an existing file** e arraste **todo o conteúdo** da pasta `sleepy-moon-site` (incluindo a pasta `netlify` e o arquivo `netlify.toml`). Clique em **Commit changes**.

### 2. Ligar ao Netlify
1. Em https://app.netlify.com, clique em **Add new project > Import an existing project > GitHub** e escolha `sleepy-moon-site`.
2. Não precisa mudar nada nas configurações. Clique em **Deploy**.
3. Você recebe um link (ex.: `sleepymoon.netlify.app`; dá para mudar o nome nas configurações). É ele que vai na bio.

### 3. Chave do Melhor Envio
1. Crie uma conta grátis em https://melhorenvio.com.br (pode ser com CPF).
2. No painel: **Integrações > Permissões de acesso > Gerar novo token**. Marque a permissão de **cotação de fretes** (`shipping-calculate`) e copie o token.
3. No Netlify: **Project configuration > Environment variables > Add a variable**:
   - `MELHOR_ENVIO_TOKEN` = o token copiado
   - `MELHOR_ENVIO_EMAIL` = seu e-mail de contato (o Melhor Envio pede para identificar quem consulta)
4. Em **Deploys**, clique em **Trigger deploy > Deploy site**. Pronto: digite um CEP na sacola para testar.

Nunca coloque o token dentro dos arquivos do site. Ele fica só no Netlify.

### Para atualizar o site depois
No GitHub, abra o arquivo (por exemplo `js/catalogo.js`), clique no lápis, edite e salve (**Commit changes**). Para fotos novas, entre na pasta `img` e use **Add file > Upload files**. O Netlify publica sozinho em cerca de 1 minuto.

### Domínio próprio
Registre o domínio no Registro.br (ex.: `sleepymoon.com.br`, cerca de R$ 40 por ano) e ligue ao Netlify em **Domain management**.

## Link direto para uma peça

Cada peça tem um link próprio, por exemplo `https://seusite/#peca/americano-pink`. Abre o site já mostrando a peça: bom para o direct, para o WhatsApp e para anúncios.

## Google Ads

No `index.html` há um espaço marcado "GOOGLE ADS / ANALYTICS" para colar o código que o Google fornece.
O site registra o evento `pedido_whatsapp` sempre que alguém envia um pedido, e esse evento pode ser usado como conversão nas campanhas.
Evite anunciar peças com marcas ou personagens de terceiros (Victoria's Secret, Disney, Hello Kitty, Bob Esponja): o Google costuma reprovar esses anúncios.

## Próximos passos possíveis

- Pagamento online (Mercado Pago, PagSeguro ou Stripe)
- Gerar a etiqueta dos Correios pelo Melhor Envio direto a partir do pedido
