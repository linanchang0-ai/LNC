import type { Metadata } from "next";
import { staticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = staticPageMetadata({
  title: "Tienda de camisetas de fútbol",
  description: "Explora todas las camisetas de fútbol de LNC SPORTS: edición local, visitante y retro, tallas S–4XL, precios en MXN y envío con seguimiento a todo México.",
  path: "/shop",
});

export default function ShopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
