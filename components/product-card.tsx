"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice, type ProductCardData } from "@/data/products";
import { useCart } from "@/components/cart-provider";
import { useI18n } from "@/components/locale-provider";
import { translateProductField } from "@/lib/i18n";
import { sizedImage } from "@/lib/image";

export function ProductCard({ product }: { product: ProductCardData }) {
  const { t, locale } = useI18n();
  const { addToCart } = useCart();
  const isOutOfStock = product.stock.toLowerCase().includes("agotado");
  const hasSizes = Boolean(product.sizes?.length) || Object.values(product.colorSizes ?? {}).some((sizes) => sizes.length > 0);
  const productName = translateProductField(locale, product.translations, "name", product.name);

  const addProduct = () => {
    if (isOutOfStock) return;
    addToCart({
      id: product.databaseId ?? product.id,
      slug: product.slug,
      name: product.name,
      translations: product.translations,
      price: product.price,
      image: product.image,
    });
  };

  return (
    <article className={`product-card ${isOutOfStock ? "is-out-of-stock" : ""}`}>
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} className="product-image-link" aria-label={`${t("Ver")} ${productName}`}>
          <Image src={sizedImage(product.image, 600, 66)} alt={productName} fill sizes="(max-width: 1023px) 50vw, (max-width: 1199px) 33vw, 295px" style={{ objectFit: "cover" }} />
        </Link>
        <div className="product-card-topline">
          {product.badge ? <span className="badge">{product.badge === "Best Seller" ? t("Más vendido") : product.badge === "Limited" ? t("Edición limitada") : product.badge}</span> : null}
        </div>
        <div className="product-card-actions">
          {hasSizes && !isOutOfStock
            ? <Link className="quick-add-button" href={`/products/${product.slug}`}>{t("Elegir talla")}</Link>
            : <button type="button" className="quick-add-button" onClick={addProduct} disabled={isOutOfStock}>{isOutOfStock ? t("Agotado") : t("Añadir al carrito")}</button>}
        </div>
      </div>
      <div className="product-body">
        <h3><Link href={`/products/${product.slug}`}>{productName}</Link></h3>
        <p>{translateProductField(locale, product.translations, "shortDescription", product.shortDescription)}</p>
        <div className="product-rating" aria-label={t("5 de 5 estrellas")}>
          <span aria-hidden="true">★★★★★</span><span>5.0</span>
        </div>
        <div className="price-row">
          <div>
            <div className="price">{formatPrice(product.price)}</div>
            {product.oldPrice ? <span className="old-price">{formatPrice(product.oldPrice)}</span> : null}
          </div>
        </div>
      </div>
    </article>
  );
}
