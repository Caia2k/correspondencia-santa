# Especificación Técnica — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña donde las personas pueden escribir una carta dirigida a Santa Claus indicando su nombre, su ciudad y su mensaje, recibir de inmediato una respuesta festiva en formato de postal del Polo Norte y consultar las cartas enviadas recientemente.

La aplicación está diseñada desde cero para ejecutarse en producción como contenedor en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `15.x` (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (`strict: true`)
- **UI y Estilos:** React `19`, Tailwind CSS `v4` (`@tailwindcss/postcss`), `lucide-react`
- **Tipografías:** `Fraunces` y `Plus Jakarta Sans` (vía `next/font/google`)
- **Runtime y Contenedor:** Node.js `24` (`node:24-alpine`), Docker multi-etapa en puerto `8080` (`0.0.0.0`)

---

## 3. Funcionalidades

### Formulario de envío (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (apilado en móvil, dos columnas en escritorio).
- Tres campos obligatorios:
  - **Tu nombre**
  - **Tu ciudad**
  - **Tu carta para Santa** (con contador dinámico y límite máximo de **500 caracteres**)
- **Chips de sugerencias rápidas** para autocompletar o complementar el texto de la carta (*Agradecer por este año*, *Mi deseo de Navidad*, *Saludo a Rodolfo y elfos*, *Promesa navideña*).
- Validación en cliente y servidor con mensajes de error claros en español.
- Botón **Enviar carta al Polo Norte** con estado de carga visual: *"Los elfos están entregando tu carta..."*.

### Postal de Santa
- Pestaña **Postal de Santa** en el buzón postal navideño.
- Presenta la respuesta en formato de postal con franja decorativa postal, sello del Polo Norte (*Correo Aéreo*), destinatario (`nombre` y `ciudad`), cuerpo de la respuesta y cita de la carta original enviada.

### Cartas recientes
- Pestaña **Cartas recientes** con contador de envíos.
- Se alimenta mediante `GET /api/cartas` al cargar la página y se actualiza automáticamente al enviar una nueva carta.
- Cada elemento muestra el remitente, la ciudad, la fecha/hora de envío, un extracto de la carta y un botón **Ver postal** que abre su respuesta en la pestaña *Postal de Santa*.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore              # Exclusiones para el build de Docker
├── .gcloudignore              # Exclusiones para despliegues con gcloud
├── .gitignore                 # Exclusiones estándar de Next.js y .env*
├── Dockerfile                 # Build multi-etapa para Google Cloud Run (puerto 8080)
├── SPEC.md                    # Especificación técnica del proyecto
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts del proyecto
├── postcss.config.mjs         # Configuración de Tailwind CSS v4
├── tsconfig.json              # Configuración de TypeScript
├── public/                    # Activos públicos estáticos
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints GET y POST /api/carta
    │   ├── globals.css        # Estilos globales y patrón postal
    │   ├── layout.tsx         # Layout raíz, metadatos y Google Fonts
    │   └── page.tsx           # Interfaz principal en dos paneles
    └── lib/
        └── santa.ts           # Tipos, plantillas de Santa y almacén en memoria
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
   *(En Windows PowerShell con ejecución de scripts restringida, usar `npm.cmd install`.)*

2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir `http://localhost:3000` en el navegador.

3. Para probar el build de producción:
   ```bash
   npm run build
   npm run start
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080`, y los archivos `.dockerignore` y `.gcloudignore`.

### Opción A: Despliegue directo desde el código fuente

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

### Opción B: Build con Cloud Build / Docker y despliegue

```bash
gcloud builds submit --tag gcr.io/<TU_PROYECTO_ID>/correspondencia-santa
gcloud run deploy correspondencia-santa \
  --image gcr.io/<TU_PROYECTO_ID>/correspondencia-santa \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 5 plantillas cálidas en español que mencionan al remitente, su ciudad, los elfos, Rodolfo y el trineo. Se aisló en su propia función para poder reemplazarla por un modelo de IA sin modificar la interfaz ni la ruta `/api/carta`.
- **Almacenamiento en memoria:** Las cartas se guardan en un arreglo en memoria (`globalThis.__cartasSanta`, con un tope de 50 registros recientes). Esto evita dependencias externas en la primera versión, aunque implica que los datos no persisten entre reinicios o múltiples instancias de Cloud Run.
- **Validación estricta en API y cliente:** `POST /api/carta` exige `nombre`, `ciudad` y `carta` no vacíos y un máximo de 500 caracteres para la carta, devolviendo HTTP `400` ante entradas inválidas.
- **Standalone output para contenedores livianos:** Se configuró `output: "standalone"` en `next.config.ts` para reducir el tamaño de la imagen final en Cloud Run y ejecutar el servidor con `node server.js` bajo un usuario sin privilegios (`nextjs`).

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la implementación de `generarRespuesta` en `src/lib/santa.ts` por una llamada a un modelo generativo (por ejemplo, Gemini API) que responda de forma personalizada al contenido específico de cada carta, manteniendo moderación y manejo de errores/fallback.
- **Persistencia permanente de cartas:** Sustituir el almacén en memoria por una base de datos gestionada (como Cloud Firestore, Cloud SQL o Supabase) para conservar las cartas entre reinicios y escalado horizontal en Cloud Run.
- **Pruebas automatizadas y observabilidad:** Añadir pruebas unitarias para `generarRespuesta` y pruebas de integración para `/api/carta`, además de logging estructurado para Cloud Run.
