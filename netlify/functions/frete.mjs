/* Sleepy Moon — cotação de frete (Correios e transportadoras) via Melhor Envio.
   Roda no Netlify (Functions). A chave fica guardada no Netlify, nunca no site.

   Variáveis no Netlify (Site configuration > Environment variables):
     MELHOR_ENVIO_TOKEN    obrigatória: token gerado no painel do Melhor Envio
     MELHOR_ENVIO_EMAIL    recomendada: e-mail de contato (o Melhor Envio pede no cabeçalho)
     MELHOR_ENVIO_SERVICOS opcional: números dos serviços, ex. "1,2" (só PAC e SEDEX).
                           Vazio = todas as transportadoras ativas na sua conta do Melhor Envio.
     CEP_ORIGEM            opcional: CEP de onde as peças saem (padrão abaixo)
     MELHOR_ENVIO_SANDBOX  opcional: "1" para usar o ambiente de testes do Melhor Envio */

const CEP_ORIGEM = "18117670";

// Embalagem estimada POR PEÇA (cm e kg). Ajuste quando tiver as medidas reais.
const EMBALAGEM = { largura: 20, altura: 4, comprimento: 25, peso: 0.3 };

// Quais serviços cotar. Vazio = todos os que estão ativos na sua conta do Melhor Envio
// (Correios, Jadlog, Loggi, J&T etc.). Para limitar, liste os números: 1 = PAC, 2 = SEDEX.
const SERVICOS = "";

// Quantas opções mostrar para a cliente (as mais baratas).
const MAX_OPCOES = 5;

const json = (dados, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export default async (req) => {
  if (req.method !== "POST") return json({ erro: "Use POST" }, 405);

  const token = process.env.MELHOR_ENVIO_TOKEN;
  if (!token) return json({ erro: "Frete ainda não configurado" }, 503);

  let dados;
  try { dados = await req.json(); } catch { return json({ erro: "Pedido inválido" }, 400); }

  const cep = String(dados.cep || "").replace(/\D/g, "");
  if (cep.length !== 8) return json({ erro: "CEP inválido" }, 400);
  const pecas = Math.min(Math.max(parseInt(dados.pecas, 10) || 1, 1), 50);
  const valor = Math.min(Math.max(Number(dados.valor) || 0, 0), 20000);

  const base = process.env.MELHOR_ENVIO_SANDBOX === "1"
    ? "https://sandbox.melhorenvio.com.br"
    : "https://melhorenvio.com.br";

  const servicos = (process.env.MELHOR_ENVIO_SERVICOS ?? SERVICOS).replace(/[^\d,]/g, "");

  let resposta;
  try {
    resposta = await fetch(`${base}/api/v2/me/shipment/calculate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": `Sleepy Moon site (${process.env.MELHOR_ENVIO_EMAIL || "sem e-mail"})`,
      },
      body: JSON.stringify({
        from: { postal_code: (process.env.CEP_ORIGEM || CEP_ORIGEM).replace(/\D/g, "") },
        to: { postal_code: cep },
        products: [{
          id: "pijama",
          width: EMBALAGEM.largura,
          height: EMBALAGEM.altura,
          length: EMBALAGEM.comprimento,
          weight: EMBALAGEM.peso,
          insurance_value: Math.round((valor / pecas) * 100) / 100,
          quantity: pecas,
        }],
        options: { receipt: false, own_hand: false },
        ...(servicos ? { services: servicos } : {}),
      }),
      signal: AbortSignal.timeout(9000),
    });
  } catch {
    return json({ erro: "Melhor Envio não respondeu" }, 502);
  }

  if (!resposta.ok) {
    console.error("Melhor Envio", resposta.status, (await resposta.text()).slice(0, 300));
    return json({ erro: "Não foi possível calcular" }, 502);
  }

  const lista = await resposta.json().catch(() => []);
  const opcoes = (Array.isArray(lista) ? lista : [])
    .filter((s) => !s.error && (s.custom_price || s.price))
    .map((s) => ({
      id: s.id,
      nome: s.name,
      empresa: (s.company && s.company.name) || "",
      preco: Math.round(Number(s.custom_price || s.price) * 100) / 100,
      prazo: Number(s.custom_delivery_time || s.delivery_time) || null,
    }))
    .sort((a, b) => a.preco - b.preco)
    .slice(0, MAX_OPCOES);

  if (!opcoes.length) return json({ opcoes, erro: "Nenhum envio disponível para esse CEP" });
  return json({ opcoes });
};
