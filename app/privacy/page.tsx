import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/server-locale";
import { translateText } from "@/lib/i18n";
import { staticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = staticPageMetadata({
  title: "Aviso de privacidad",
  description: "Qué datos personales recopilamos, para qué los usamos, cuánto tiempo los conservamos y cómo ejercer tus derechos sobre ellos.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translateText(locale, text);
  return (
    <div className="container-shell" style={{ padding: "24px 0 40px" }}>
      <div className="page-hero">
        <h1>{t("Política de privacidad")}</h1>
      </div>
      <div className="form-card legal-content" style={{ maxWidth: 820 }}>
        <p>{t("Esta Política de privacidad explica cómo LNC SPORTS recopila, utiliza, conserva y protege información personal cuando visitas nuestro sitio web o realizas un pedido.")}</p>
        <h2>{t("Información que recopilamos")}</h2><p>{t("Podemos recopilar datos de contacto, información de cuenta, detalles del pedido y entrega, mensajes de atención al cliente, información de dispositivo y navegación, e información que decidas proporcionarnos. Los pagos son procesados por proveedores como PayPal; no recibimos ni almacenamos todos los datos de tarjetas.")}</p>
        <h2>{t("Cómo usamos la información")}</h2><p>{t("Usamos la información para procesar pedidos, organizar entregas, comunicarnos sobre tu compra, brindar soporte, prevenir fraude, mejorar nuestro sitio, cumplir obligaciones legales y enviar correos de marketing cuando eliges recibirlos.")}</p>
        <h2>{t("Cookies y proveedores de servicios")}</h2><p>{t("Usamos cookies esenciales para operar el sitio y podemos usar analítica o tecnologías similares para entender su rendimiento. Podemos compartir información necesaria con proveedores que nos ayudan a procesar pagos, entregar pedidos, alojar el sitio, brindar seguridad, analítica o soporte. Estos proveedores pueden procesar información solo según lo necesario para sus servicios y obligaciones legales.")}</p>
        <h2>{t("Seguridad y conservación")}</h2><p>{t("Usamos medidas administrativas, técnicas y organizativas razonables para proteger la información personal. Ningún sistema en línea puede garantizar seguridad absoluta. Conservamos la información solo durante el tiempo necesario para los fines descritos, incluidos requisitos de pedidos, fiscales, prevención de fraude y legales.")}</p>
        <h2>{t("Tus derechos de privacidad")}</h2><p>{t("Sujeto a la legislación aplicable, puedes solicitar acceso, corrección, eliminación o información sobre el uso de tus datos personales, y darte de baja de comunicaciones de marketing en cualquier momento. Parte de la información puede conservarse cuando sea obligatorio por ley o razonablemente necesario para resolver transacciones y disputas.")}</p>
        <h2>{t("Actualizaciones y contacto")}</h2><p>{t("Podemos actualizar esta Política por cambios operativos o legales. Para preguntas o solicitudes de privacidad, contáctanos desde nuestra página de")} <a href="/contact">{t("Contacto")}</a>.</p>
      </div>
    </div>
  );
}
