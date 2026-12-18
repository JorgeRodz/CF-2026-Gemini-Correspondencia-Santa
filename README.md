# 🎅 La Correspondencia de Santa

Escríbele una carta a Santa y recibe su respuesta en segundos, en forma de postal del Polo Norte.

La respuesta la genera Gemini en Vertex AI, las cartas se guardan en Cloud Firestore y todo corre en Cloud Run. No hay API keys ni archivos de credenciales en el código: la app usa las credenciales por defecto de Google Cloud (ADC).

> Proyecto del Día 11 de **12 Días de Gemini 2026** de Código Facilito.

| | |
|---|---|
| 🌐 **URL en producción** | https://correspondencia-santa-p4t52yr3tq-uc.a.run.app |
| 🗄️ **Servicio de datos** | Cloud Firestore (modo Native, colección `cartas`) |
| 🤖 **Modelo** | `gemini-3.8-flash` (Vertex AI) |
| 📍 **Región** | `us-central1` |

## ✨ Qué hace

- Formulario con nombre, ciudad y carta (máximo 500 caracteres), con sugerencias para no empezar desde cero.
- Santa responde con una postal personalizada que menciona tu nombre, tu ciudad y lo que le pediste.
- Cada carta se guarda en Firestore.
- La pestaña **Cartas recientes** muestra las últimas 20.
- Modo claro y oscuro.

## 📜 System Prompt

Este es el texto exacto que recibe Gemini como instrucción de sistema:

```text
Eres Santa Claus respondiendo cartas desde el Polo Norte en español. Escribe una respuesta cálida, mágica, personalizada y breve (1 a 2 párrafos) dirigida por su nombre a quien escribe, mencionando su ciudad y respondiendo con cariño a lo que contó o pidió en su carta.
```

## 🏗️ Arquitectura

```mermaid
flowchart LR
  U(["Navegador"]) -->|HTTPS| CR

  subgraph GCP["Google Cloud"]
    CR["Cloud Run<br/>Next.js 15"]
    VAI["Vertex AI<br/>Gemini"]
    FS[("Firestore<br/>colección cartas")]
    LOG["Cloud Logging"]
  end

  CR -->|genera respuesta| VAI
  CR -->|guarda y consulta| FS
  CR -.->|errores| LOG
```

| Servicio | Para qué lo uso |
|---|---|
| ☁️ **Cloud Run** | Corre la app (frontend y API en el mismo contenedor). |
| 🤖 **Vertex AI** | Genera la respuesta de Santa con `gemini-3.8-flash`. |
| 🗄️ **Firestore** | Guarda las cartas y devuelve las más recientes. |
| 🔐 **IAM + ADC** | La cuenta de servicio de Cloud Run tiene `roles/aiplatform.user` y `roles/datastore.user`. |
| 🛠️ **Cloud Build** | Construye la imagen al desplegar con `--source .`. |
| 📋 **Cloud Logging** | Guarda los errores del servidor. |

### Cómo viaja una carta

1. El navegador manda la carta a `POST /api/carta`.
2. El servidor valida los campos y le pide la respuesta a Gemini.
3. Guarda la carta en Firestore con `createdAt` del servidor.
4. Devuelve la postal.

Si Firestore falla, el error queda en los logs y la persona igual ve la respuesta de Santa. Guardar la carta importa, pero no tanto como para dejar a alguien sin su postal.

## 🔌 API

**`POST /api/carta`**: recibe `{ nombre, ciudad, carta }` y devuelve la respuesta de Santa.

**`GET /api/cartas`**: devuelve las 20 cartas más recientes, ordenadas por `createdAt` de más nueva a más vieja. Solo regresa `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`. El texto original de la carta no se expone.

Cada documento en `cartas` tiene:

```text
nombre     string
ciudad     string
carta      string
respuesta  string
createdAt  timestamp (del servidor)
```

## 📁 Estructura

```text
src/
├── app/
│   ├── api/carta/route.ts     # POST: Gemini + guardado en Firestore
│   ├── api/cartas/route.ts    # GET: últimas 20 cartas
│   └── page.tsx               # Página principal
├── components/
│   ├── BuzonSanta.tsx         # Formulario, postal y cartas recientes
│   └── ThemeToggle.tsx
└── lib/
    ├── firestore.ts           # Cliente de Firestore y consultas
    └── santa.ts               # Tipos y constantes
```

## 💻 Correrlo en local

Necesitas Node.js 20+ y `gcloud` con acceso a un proyecto que tenga Vertex AI y Firestore habilitados.

```bash
npm install
gcloud auth application-default login
export GOOGLE_CLOUD_PROJECT=<TU-PROJECT-ID>
npm run dev
```

Abre http://localhost:3000.

## 🚀 Desplegar en Cloud Run

Primero, dale permisos a la cuenta de servicio:

```bash
gcloud projects add-iam-policy-binding <TU-PROJECT-ID> \
  --member="serviceAccount:<CORREO-CUENTA-SERVICIO>" \
  --role="roles/datastore.user"

gcloud projects add-iam-policy-binding <TU-PROJECT-ID> \
  --member="serviceAccount:<CORREO-CUENTA-SERVICIO>" \
  --role="roles/aiplatform.user"
```

Después, despliega:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --update-env-vars GOOGLE_CLOUD_PROJECT=<TU-PROJECT-ID>
```

## 📝 Notas

- `next.config.ts` tiene `serverExternalPackages: ["@google-cloud/firestore"]`. Sin eso, Next.js empaqueta Firestore y `FieldValue.serverTimestamp()` truena al guardar.
- Firestore y Gemini solo se usan del lado del servidor. El navegador nunca habla directo con ellos.
- El contenedor corre con un usuario sin privilegios.

## 🔮 Ideas para después

- Límite de peticiones por IP.
- Un enlace para compartir cada postal.
- Pruebas con el emulador de Firestore.

## 🧰 Tecnologías

Next.js 15 · React 19 · TypeScript · Tailwind CSS · `@google/genai` · `@google-cloud/firestore` · Docker · Cloud Run

## 📄 Licencia

[MIT](LICENSE)

