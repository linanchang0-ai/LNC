/**
 * 下单链路端到端测试（只创建订单，不扣款）。
 * 用法: node scripts/order-flow-test.mjs [baseUrl]
 */
const BASE = process.argv[2] || "https://linanchang.com";

const PRODUCT = {
  id: "2d95dbeb-250d-45b1-9fd4-70f04cae223f",
  color: "negro",
  size: "M",
  quantity: 2,
};

const customer = {
  customerName: "Prueba Interna LNC",
  email: "prueba@linanchang.com",
  phone: "+52 55 1234 5678",
  shippingAddress: {
    state: "Ciudad de México",
    city: "Ciudad de México",
    postalCode: "01000",
    neighborhood: "San Ángel",
    street: "Av. Revolución",
    number: "123",
  },
};

const orderId = `ts-${Date.now()}`;
const body = {
  items: [PRODUCT],
  currency: "MXN",
  orderId,
  ...customer,
};

console.log("== 1. 提交下单请求 ==");
console.log("订单号:", orderId);
console.log("商品:", PRODUCT.id, PRODUCT.color, PRODUCT.size, "×", PRODUCT.quantity);

const res = await fetch(`${BASE}/api/paypal/create-order`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "User-Agent": "LNC-internal-flow-test" },
  body: JSON.stringify(body),
});
const text = await res.text();
console.log("HTTP", res.status);
console.log(text.slice(0, 600));

let data = {};
try {
  data = JSON.parse(text);
} catch {}
if (data.approvalUrl) {
  console.log("\n== 2. 审批链接可达性 ==");
  console.log("approvalUrl:", data.approvalUrl.slice(0, 120) + "...");
  const page = await fetch(data.approvalUrl, { redirect: "manual" }).catch((e) => ({ status: "ERR", headers: new Map(), error: e.message }));
  console.log("打开审批页 HTTP:", page.status);
  const loc = page.headers?.get?.("location");
  if (loc) console.log("跳转至:", loc.slice(0, 160));
}
console.log("\nRESULT_JSON " + JSON.stringify({ status: res.status, orderId, paypalOrderId: data.id ?? null, approvalUrl: data.approvalUrl ?? null }));
