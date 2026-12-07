import type { Metadata } from "next";
import type { Product } from "@/data/products";
import { siteConfig } from "@/lib/site-config";

export const DEFAULT_OG_IMAGE = "/hero/atardecer-desktop.webp";

export function absoluteUrl(path = "/"): string {
  try {
    return new URL(path, siteConfig.siteUrl).toString();
  } catch {
    return path;
  }
}

/** 去掉商品名里的中文备注（供应商原名常带「（球员2026墨西哥主场）」这种尾巴），只用于 SEO 标题。 */
export function cleanSeoTitle(text: string): string {
  const stripped = (text || "")
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*[\u4e00-\u9fff][^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return stripped || (text || "").trim();
}

export function truncate(text: string, max = 158): string {
  const value = (text || "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

/** 价格下限保护：MXN 金额取整，避免结构化数据出现 NaN。 */
function safePrice(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : 0;
}

export function staticPageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const socialTitle = `${title} | LNC SPORTS`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: absoluteUrl(path),
      siteName: "LNC SPORTS",
      locale: "es_MX",
      images: [{ url: DEFAULT_OG_IMAGE, alt: "LNC SPORTS" }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [DEFAULT_OG_IMAGE] },
  };
}

export function organizationSchema() {
  const sameAs = [siteConfig.social.instagram, siteConfig.social.facebook, siteConfig.social.tiktok].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: "LNC SPORTS",
    alternateName: "LNC Sports México",
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.png"),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: siteConfig.meta.description,
    areaServed: { "@type": "Country", name: "Mexico" },
    ...(siteConfig.whatsappNumber
      ? {
          contactPoint: [
            {
              "@type": "ContactPoint",
              telephone: `+${siteConfig.whatsappNumber}`,
              contactType: "customer service",
              areaServed: "MX",
              availableLanguage: ["es", "en"],
            },
          ],
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: "LNC SPORTS",
    url: absoluteUrl("/"),
    inLanguage: "es-MX",
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

type ProductSchemaInput = {
  product: Product;
  displayName: string;
  description: string;
  slug: string;
};

export function productSchema({ product, displayName, description, slug }: ProductSchemaInput) {
  const url = absoluteUrl(`/products/${slug}`);
  const images = [...new Set([product.image, ...(product.gallery ?? [])].filter(Boolean))];
  const outOfStock = product.stock.toLowerCase().includes("agotado");
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: displayName,
    description: truncate(description, 500),
    sku: String(product.databaseId ?? product.id),
    url,
    ...(images.length ? { image: images } : {}),
    brand: { "@type": "Brand", name: "LNC SPORTS" },
    category: product.category,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "MXN",
      price: safePrice(product.price),
      itemCondition: "https://schema.org/NewCondition",
      availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      seller: { "@id": absoluteUrl("/#organization") },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "MX" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 8, maxValue: 15, unitCode: "DAY" },
        },
      },
    },
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
