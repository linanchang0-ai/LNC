"use client";

import Link from "next/link";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { useI18n } from "@/components/locale-provider";
import { siteConfig } from "@/lib/site-config";
import { usePathname } from "next/navigation";
import { translateText } from "@/lib/i18n";

export function Footer() {
  const { locale: selectedLocale } = useI18n();
  const pathname = usePathname();
  const locale = pathname?.startsWith("/admin") ? "zh" : selectedLocale;
  const t = (text: string) => translateText(locale, text);
  const whatsappHref = siteConfig.whatsappNumber ? `https://wa.me/${siteConfig.whatsappNumber}` : "/contact";
  const whatsappProps = siteConfig.whatsappNumber ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const socialLinks = [
    { label: "Instagram", href: siteConfig.social.instagram },
    { label: "Facebook", href: siteConfig.social.facebook },
    { label: "TikTok", href: siteConfig.social.tiktok },
  ].filter((item) => item.href);
  return (
    <footer className="footer">
      <div className="container-shell footer-grid">
        <div>
          <div className="brand footer-brand">
            <span className="brand-mark">L</span>
            <span>LNC SPORTS</span>
          </div>
          <p className="muted" style={{ maxWidth: 280 }}>
            {t("Camisetas de fútbol para hinchas, con envío a todo México y pago seguro.")}
          </p>
        </div>

        <div>
          <h3 className="footer-title">{t("Tienda")}</h3>
          <div className="footer-links">
            <Link href="/shop">{t("Comprar todo")}</Link>
            <Link href="/equipos">{t("Equipos")}</Link>
            <Link href="/ligas">{t("Ligas")}</Link>
            <Link href="/#productos-destacados">{t("Más vendidos")}</Link>
            <Link href="/#featured-collection">{t("Colecciones")}</Link>
          </div>
        </div>

        <div>
          <h3 className="footer-title">{t("Atención al cliente")}</h3>
          <div className="footer-links">
            <Link href={whatsappHref} {...whatsappProps}>{t("Contacto")}</Link>
            <Link href="/order-lookup">{t("Consulta tu pedido")}</Link>
            <Link href="/shipping">{t("Política de envíos")}</Link>
            <Link href="/returns-policy">{t("Devoluciones y reembolsos")}</Link>
          </div>
        </div>

        <div>
          <h3 className="footer-title">{t("Nosotros")}</h3>
          <div className="footer-links">
            <Link href="/about">{t("Nuestra historia")}</Link>
            <Link href="/about">{t("Sobre LNC SPORTS")}</Link>
          </div>
        </div>

        <div>
          <h3 className="footer-title">{t("Legal")}</h3>
          <div className="footer-links">
            <Link href="/terms">{t("Términos y condiciones")}</Link>
            <Link href="/shipping">{t("Política de envíos")}</Link>
            <Link href="/returns-policy">{t("Política de devoluciones")}</Link>
            <Link href="/payments">{t("Política de pagos")}</Link>
            <Link href={whatsappHref} {...whatsappProps}>{t("Contacto")}</Link>
            <Link href="/privacy">{t("Política de privacidad")}</Link>
            <Link href="/cookies">{t("Cookies")}</Link>
          </div>
        </div>
      </div>
      <div className="container-shell footer-bottom"><span>{t("© 2026 LNC SPORTS. Todos los derechos reservados.")}</span>{socialLinks.length > 0 ? <span className="footer-social">{socialLinks.map((item, index) => <span key={item.label}>{index > 0 ? " · " : null}<a href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a></span>)}</span> : null}</div>
      <div className="container-shell footer-newsletter"><strong>{t("Únete a la comunidad LNC SPORTS.")}</strong><NewsletterSignup compact /></div>
    </footer>
  );
}
