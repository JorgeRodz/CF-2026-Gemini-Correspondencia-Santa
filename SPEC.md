# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña en español donde las personas pueden escribir y enviar una carta dirigida a Santa Claus y recibir de inmediato una respuesta personalizada en formato de postal del Polo Norte, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada desde el inicio con una arquitectura limpia y preparada para ejecutarse en producción sobre **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js 15 (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (modo estricto)
- **Estilos:** Tailwind CSS 3 + tipografías `Plus Jakarta Sans` y `Merriweather` (`next/font/google`)
- **Runtime / Contenedor:** Node.js 20 (`node:20-alpine` en build multi-etapa)
- **Despliegue objetivo:** Google Cloud Run (puerto `8080`, escucha en `0.0.0.0`)

---

## 3. Funcionalidades

### Formulario de envío (Panel izquierdo)
- Tres campos obligatorios: **Tu nombre** (máx. 80 caracteres), **Tu ciudad** (máx. 80 caracteres) y **Tu carta para Santa** (máx. 500 caracteres).
- Contador de caracteres en vivo (`0/500`) sobre el campo de la carta.
- **Chips de sugerencias rápidas** que insertan o agregan frases navideñas al texto de la carta con un clic.
- Validación tanto en cliente como en servidor (`POST /api/carta`) con mensajes de error claros en español.
- Botón **"Enviar carta al Polo Norte"** con estado deshabilitado durante la petición.

### Postal de Santa (Panel derecho — pestaña "Postal de Santa")
- Al enviar una carta, se muestra el estado de carga *"Los elfos están entregando tu carta..."*.
- Al recibir la respuesta, se despliega una **postal navideña** con borde de correo aéreo, sello oficial del Polo Norte, nombre y ciudad del remitente, la respuesta de Santa, un extracto de la carta enviada, firma y fecha.

### Cartas recientes (Panel derecho — pestaña "Cartas recientes")
- Consulta `GET /api/carta` para mostrar el historial reciente de cartas enviadas (hasta 50 registros en memoria, ordenados del más reciente al más antiguo).
- Cada elemento muestra remitente, ciudad, fecha, un extracto de la carta y un botón **"Ver postal de Santa →"** para abrir esa respuesta en la pestaña principal.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── public/
│   └── .gitkeep
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts          # Endpoints POST y GET de cartas
│   │   ├── globals.css               # Estilos base y clase .borde-postal
│   │   ├── layout.tsx                # Layout raíz, fuentes y metadatos
│   │   └── page.tsx                  # Página principal (SSR dinámico)
│   ├── components/
│   │   └── BuzonSanta.tsx            # Interfaz cliente de dos paneles
│   └── lib/
│       ├── santa.ts                  # Tipos, MAX_CARTA_LENGTH y generarRespuesta()
│       └── store.ts                  # Almacenamiento en memoria del servidor
├── .dockerignore
├── .gcloudignore
├── .gitignore
├── Dockerfile                        # Multi-etapa para Cloud Run (0.0.0.0:8080)
├── next.config.ts                    # output: "standalone"
├── package.json
├── postcss.config.mjs
├── SPEC.md
├── tailwind.config.ts
└── tsconfig.json
```

---

## 5. Cómo correr en local

Requisitos previos: **Node.js 20+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

Para probar la compilación de producción localmente:

```bash
npm run build
npm run start
```

---

## 6. Cómo desplegar en Cloud Run

La aplicación incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado para `0.0.0.0:8080`, y archivos `.dockerignore` / `.gcloudignore` que excluyen `node_modules`, `.next`, `.git` y `.env*`.

### Opción A: Despliegue directo desde el código fuente

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

### Opción B: Construir imagen local o con Cloud Build y desplegar

```bash
# Construir imagen con Docker
docker build -t correspondencia-santa .

# Probar el contenedor en local
docker run --rm -p 8080:8080 correspondencia-santa
```

---

## 7. Decisiones tomadas

1. **Respuestas prediseñadas por ahora (`src/lib/santa.ts`):**
   - La función `generarRespuesta({ nombre, ciudad, carta })` selecciona una plantilla festiva en español que incluye el nombre, la ciudad, menciones a los elfos, a Rodolfo o al trineo, y agradece la carta.
   - Se definió como función `async` desacoplada para poder reemplazar su implementación por una llamada a un modelo de IA sin modificar `src/app/api/carta/route.ts` ni el frontend.
2. **Cartas guardadas en memoria (`src/lib/store.ts`):**
   - Las cartas se almacenan en una lista en memoria anclada en `globalThis.__cartasSanta` con un tope de 50 registros (`MAX_CARTAS_EN_MEMORIA = 50`).
   - Esto evita dependencias externas en la primera versión, aunque implica que los datos se reinician al redesplegar o reiniciar la instancia en Cloud Run.
3. **Renderizado dinámico en `src/app/page.tsx`:**
   - Se usa `export const dynamic = "force-dynamic"` para que la página inicial refleje las cartas recientes almacenadas en el servidor al cargar.
4. **Empaquetado `standalone` para Cloud Run:**
   - Reduce el tamaño de la imagen final en Docker al copiar únicamente `.next/standalone`, `.next/static` y `public` bajo un usuario sin privilegios (`nextjs`).

---

## 8. Pendientes

- **Conectar un modelo de IA:** reemplazar el cuerpo de `generarRespuesta()` en `src/lib/santa.ts` por una llamada a un modelo generativo (por ejemplo, Gemini) para responder de forma dinámica al contenido específico de cada carta, manteniendo manejo de errores y fallback.
- **Persistencia permanente:** sustituir el almacén en memoria (`src/lib/store.ts`) por una base de datos persistente (por ejemplo, Cloud Firestore, Cloud SQL o Memorystore) para conservar las cartas entre reinicios y múltiples réplicas de Cloud Run.
- **Pruebas automatizadas:** agregar pruebas unitarias para `generarRespuesta()` y pruebas de integración para `/api/carta`.
