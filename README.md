# LNC SPORTS

Tienda en línea de camisetas de fútbol para el mercado mexicano, con pago seguro y envío con seguimiento.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS
- Vercel ready
- PayPal ready
- Supabase ready
- Resend optional for transactional email

## Scripts

```bash
npm install
npm run dev
npm run build
npm run start
```

## Variables de entorno

Crea un archivo `.env.local` con las siguientes variables:

```bash
NEXT_PUBLIC_SITE_URL=https://linanchang.com
NEXT_PUBLIC_WHATSAPP_NUMBER=8615219204028
NEXT_PUBLIC_SUPABASE_URL=https://hffptjdlcrpewcdhvcub.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role
PAYPAL_CLIENT_ID=tu-client-id
NEXT_PUBLIC_PAYPAL_CLIENT_ID=tu-client-id
PAYPAL_CLIENT_SECRET=tu-client-secret
PAYPAL_ENVIRONMENT=sandbox
PAYPAL_WEBHOOK_ID=tu-webhook-id
EMAIL_FROM=orders@linanchang.com
```

El botón flotante de contacto abre directamente el WhatsApp `+86 152 1920 4028`. Puedes cambiar el destino configurando `NEXT_PUBLIC_WHATSAPP_NUMBER` con el código de país y solo dígitos; el número se incluye en el enlace público de contacto.

Para enviar confirmaciones de pedido y avisos de envío, agrega también `RESEND_API_KEY` en Vercel y verifica el dominio de `EMAIL_FROM` en Resend. Sin esa clave los pagos y envíos continúan funcionando, pero no se enviarán correos.

Para activar límite de solicitudes global entre instancias de Vercel, crea una base de datos Redis en Upstash y configura `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` en Vercel. Sin estas variables, el sitio conserva un límite de seguridad local por instancia.

El procedimiento de respaldo, recuperación y simulacros está en [docs/backup-recovery.md](docs/backup-recovery.md). Los respaldos de base de datos no incluyen los archivos del bucket de Storage, por lo que las imágenes deben conservarse por separado.

El procedimiento para identificar y reparar pedidos históricos incompletos está en [docs/order-reconciliation.md](docs/order-reconciliation.md).

El acceso al panel se concede por usuario de Supabase, siguiendo [docs/admin-access.md](docs/admin-access.md).

Antes de activar pagos reales, configura en PayPal el webhook `PAYMENT.CAPTURE.COMPLETED` y los eventos `PAYMENT.REFUND.*` apuntando a `https://linanchang.com/api/paypal/webhook`. Ejecuta todas las migraciones de `supabase/migrations` y verifica que `GET /api/health` responda `200` antes de publicar.

Para administrar el carrusel de inicio, ejecuta también la migración `20261022120000_create_homepage_slides.sql`. Después, las cuentas con rol `admin` u `operations` pueden subir y ordenar imágenes desde `/admin/slides`.

Para ordenar las categorías, aplica la migración `20261120110000_add_category_order.sql`. En el panel de productos, las flechas de cada categoría guardan el mismo orden para la tienda y el panel; las categorías nuevas se agregan al final.

La tienda carga el catálogo por lotes de 24 tarjetas. `GET /api/products/cards` acepta `page`, `pageSize`, `category`, `price` y `sort`; filtra, ordena y cuenta en la base de datos, y devuelve `items`, `total`, `page`, `pageSize` y `hasMore`. La página pide el siguiente lote solo al pulsar «Cargar más productos», sin recargar ni volver a descargar lo ya visible.

El catálogo se lee en páginas de la base de datos, sin limitarse a los primeros 1.000 resultados. Los productos en borrador permanecen visibles únicamente en el panel.
La tienda solicita solo los datos necesarios para las tarjetas; si la carga falla, permite volver a intentarla sin recargar la página.

La página de inicio muestra hasta 30 productos publicados que estén marcados como destacados en el panel.
Al actualizar un destacado, vuelve a cargar la página de inicio para ver la selección actualizada.

Al subir imágenes JPEG de productos desde el panel, el navegador las reduce a un máximo de 1600 píxeles de ancho y 8000 de alto y usa calidad 80, siempre que el resultado sea más pequeño. Las imágenes PNG, WebP y GIF compatibles de hasta 7 MB se conservan sin cambios para no perder transparencia o animación. Guarda los originales por separado.

## Estado actual

El proyecto ya incluye:

- layout principal y branding premium
- páginas públicas del storefront
- catálogo y detalle de producto
- carrito, checkout y cuentas
- estructura modular para Supabase, PayPal y env validation
- contenido en español mexicano

Este sitio está listo para continuar desarrollando la integración real con PayPal, Supabase, Resend y el panel administrativo protegible.
