# Especificación Técnica: La Correspondencia de Santa

## 1. Visión general
**La Correspondencia de Santa** es una aplicación web construida con **Next.js 14 (App Router)**, **TypeScript** y **Tailwind CSS**, preparada para ejecutarse en contenedor sobre **Google Cloud Run**. Permite a cualquier visitante escribir una carta navideña a Santa Claus y recibir de inmediato una respuesta festiva en formato postal, además de consultar las cartas enviadas recientemente en la instancia activa del servidor.

- **Idioma de la interfaz y respuestas:** español (`lang="es"`).
- **Dependencias de IA / secretos:** ninguna en esta versión; no requiere API keys ni variables de entorno externas.

---

## 2. Arquitectura y estructura de archivos

```text
correspondencia-santa/
├── .dockerignore
├── .eslintrc.json
├── .gcloudignore
├── .gitignore
├── Dockerfile
├── SPEC.md
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── public/
│   ├── .gitkeep
│   └── christmas-bg.jpg
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/
    │   │   │   └── route.ts
    │   │   └── cartas/
    │   │       └── route.ts
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── BuzonNavideno.tsx
    │   └── CartaForm.tsx
    └── lib/
        ├── firestore.ts
        ├── santa.ts
        ├── store.ts
        └── types.ts
```

---

## 3. Interfaz de usuario (`src/app/page.tsx` y `src/components/`)

### 3.1 Estética y diseño responsivo
- Paleta navideña intensa y atractiva para niños configurada en `tailwind.config.ts`: verde árbol de Navidad (`christmas.pine` `#0B6E3D`, `christmas.pineDark` `#064427`), rojo vivo (`christmas.red` `#D91E2A`), dorado estrella (`christmas.gold` `#F2B705`), blanco nieve (`christmas.parchment` `#FFFFFF`) y tinta oscura legible (`christmas.ink` `#132A1E`).
- Fondo de pantalla navideño ilustrado (`public/christmas-bg.jpg`) aplicado con `.christmas-wallpaper` en `globals.css` y `layout.tsx`, sobre el cual resaltan tarjetas blancas con borde dorado.
- Tipografía mediante `next/font/google` en `src/app/layout.tsx`: `Plus Jakarta Sans` (`--font-sans`) para controles y lectura general, `Lora` (`--font-serif`) para títulos y el cuerpo legible de la postal, y `Caveat` (`--font-handwriting`) reservada para el nombre del destinatario y la firma de Santa.
- Animaciones con **GSAP** y **`ScrollTrigger`** (`gsap.matchMedia()` respetando `prefers-reduced-motion: reduce`), microinteracciones táctiles en botones, chips y pestañas, y sección `"El viaje de tu carta al Polo Norte"` animada al hacer scroll.
- Disposición en dos paneles (`grid-cols-1 lg:grid-cols-2`): apilados en pantallas móviles y lado a lado en escritorio.

### 3.2 Panel izquierdo — Formulario (`src/components/CartaForm.tsx`)
- Campos obligatorios:
  1. **Tu nombre** (`nombre`, máximo 80 caracteres).
  2. **Tu ciudad** (`ciudad`, máximo 80 caracteres).
  3. **Tu carta para Santa** (`carta`, máximo 500 caracteres con contador en vivo `N/500`).
- **Chips de sugerencias rápidas:** 4 botones (`"Salud y alegría"`, `"Gracias a los elfos"`, `"Un detalle sorpresa"`, `"Nieve y chocolate"`) que rellenan el campo de la carta con un texto base editable.
- Botón de envío: **`"Enviar carta al Polo Norte"`** (deshabilitado durante la petición en curso).
- Mensajes de validación accesible (`role="alert"`) tanto en cliente como reflejando los errores devueltos por el servidor.

### 3.3 Panel derecho — Buzón navideño (`src/components/BuzonNavideno.tsx`)
- Dos pestañas accesibles (`role="tablist"`):
  1. **`"Postal de Santa"`:** muestra la postal generada para el envío actual con borde perforado tipo sello postal (`.postcard-stamp-edge`), cenefa postal `.airmail-border`, sello y matasellos animado del Polo Norte, destinatario y ciudad, cuerpo del mensaje en tipografía serif legible (`Lora`, `16px/17px`, interlineado `1.8`), fecha formateada y firma manuscrita **`"Santa Claus, Polo Norte"`**. Antes de recibir una respuesta muestra un estado inicial de bienvenida.
  2. **`"Cartas recientes (N)"`:** lista las cartas obtenidas desde `GET /api/cartas`, mostrando remitente, ciudad, fecha (`createdAt`), vista previa de la respuesta de Santa y un botón **`"Ver postal →"`** para abrir esa postal en la primera pestaña.
- **Estado de carga:** mientras `POST /api/carta` está en curso, muestra el indicador **`"Los elfos están entregando tu carta..."`**.

---

## 4. Lógica de negocio y persistencia (`src/lib/`)

### 4.1 Tipos compartidos (`src/lib/types.ts`)
- Constantes exportadas:
  - `MAX_CARTA_LENGTH = 500`
  - `MAX_NOMBRE_LENGTH = 80`
  - `MAX_CIUDAD_LENGTH = 80`
- Modelo `CartaReciente`:
  ```ts
  export interface CartaReciente {
    id: string;
    nombre: string;
    ciudad: string;
    respuesta: string;
    createdAt: string; // ISO 8601
  }
  ```

### 4.2 Persistencia en Google Cloud Firestore (`src/lib/firestore.ts`)
- Uso exclusivo en el servidor mediante `@google-cloud/firestore` con **Application Default Credentials (ADC)** (sin API keys ni archivos JSON de credenciales).
- Colección **`cartas`**:
  - `guardarCartaEnFirestore({ nombre, ciudad, carta, respuesta })`: inserta un documento con `nombre`, `ciudad`, `carta`, `respuesta` y `createdAt: FieldValue.serverTimestamp()`.
  - `obtenerCartasRecientesFirestore(limite = 20)`: consulta las 20 cartas más recientes ordenadas por `createdAt` descendente proyectando únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`.

---

## 5. API HTTP (`src/app/api/`)

Configuradas con `export const dynamic = "force-dynamic"` y cabecera `Cache-Control: no-store` en todas las respuestas.

### 5.1 `POST /api/carta` (`src/app/api/carta/route.ts`)
- **Cuerpo esperado (`application/json`):** `{ "nombre": string, "ciudad": string, "carta": string }`.
- **Validaciones:**
  - JSON válido y objeto no nulo (`400` si es inválido).
  - Tras aplicar `.trim()`, ninguno de los 3 campos puede estar vacío (`400`).
  - `nombre.length <= 80` y `ciudad.length <= 80` (`400`).
  - `carta.length <= 500` (`400`).
- **Generación y guardado:** genera la respuesta con `@google/genai` (Vertex AI, `gemini-3.8-flash`) y guarda en Firestore. Si falla el guardado en Firestore, registra el error en logs (`console.error`) y devuelve igualmente `201 Created` con `{ respuesta, carta: CartaReciente }`.

### 5.2 `GET /api/cartas` (`src/app/api/cartas/route.ts`)
- **Respuesta `200 OK`:** devuelve hasta 20 cartas recientes ordenadas por `createdAt` descendente con únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`:
  ```json
  {
    "cartas": [
      {
        "id": "firestore-doc-id",
        "nombre": "Sofía",
        "ciudad": "Guadalajara",
        "respuesta": "...",
        "createdAt": "2026-12-18T19:35:00.000Z"
      }
    ]
  }
  ```

---

## 6. Empaquetado y despliegue en Google Cloud Run

- **`next.config.mjs`:** habilita `output: 'standalone'`.
- **`Dockerfile`:** construcción multi-etapa basada en `node:20-alpine` (`deps` → `builder` → `runner`):
  - Ejecuta `npm run build` y copia `.next/standalone`, `.next/static` y `public`.
  - Corre bajo usuario sin privilegios `nextjs` (`uid 1001`).
  - Define `ENV PORT=8080`, `ENV HOSTNAME="0.0.0.0"`, `EXPOSE 8080` y `CMD ["node", "server.js"]`.
- **Exclusiones:**
  - `.dockerignore`, `.gcloudignore` y `.gitignore` excluyen `node_modules`, `.next`, `.git` y `.env*`.
  - `.gcloudignore` conserva el `Dockerfile` para permitir despliegues directos con `gcloud run deploy --source .`.

---

## 7. Criterios de verificación
1. `tsc --noEmit` y `npm run lint` sin errores ni advertencias.
2. `npm run build` genera `.next/standalone/server.js`.
3. `GET /` responde `200`; `GET /api/cartas` responde `200` con `{ cartas }` (hasta 20 elementos con `id`, `nombre`, `ciudad`, `respuesta`, `createdAt`).
4. `POST /api/carta` válido responde `201` con `{ respuesta, carta }` incluso si falla el guardado en Firestore (registrando el error en logs).
5. `POST /api/carta` con campos vacíos o `carta` > 500 caracteres responde `400`.
