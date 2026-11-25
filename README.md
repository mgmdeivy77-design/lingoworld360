# LingoWorld AI — Fase 1

Base funcional de la PWA. Incluye React + TypeScript + Vite, interfaz inicial responsive, manifiesto PWA, service worker, icono SVG, configuración para Vercel y estructura preparada para los siguientes módulos.

## Requisitos
- Node.js 20 o superior (recomendado)
- npm
- Cuenta de GitHub
- Cuenta de Vercel

## 1. Ejecutar localmente

```bash
npm install
npm run dev
```

Vite mostrará una URL local. Para probar desde otro dispositivo en la misma red, utiliza la dirección de red que muestre Vite.

## 2. Comprobar compilación

```bash
npm run typecheck
npm run build
npm run preview
```

El resultado de producción queda en `dist/`.

## 3. Crear el repositorio GitHub

1. Crea un repositorio privado llamado `lingoworld-ai`.
2. Descomprime este proyecto.
3. Sube todos los archivos y carpetas, conservando la estructura.
4. No subas `.env` ni claves privadas.

Desde una terminal, también puedes ejecutar:

```bash
git init
git add .
git commit -m "Fase 1: fundamentos de LingoWorld AI"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/lingoworld-ai.git
git push -u origin main
```

Sustituye `TU_USUARIO` por tu usuario real de GitHub.

## 4. Publicar en Vercel

1. Entra en Vercel e inicia sesión con GitHub.
2. Selecciona **Add New → Project**.
3. Importa `lingoworld-ai`.
4. Framework: Vite.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Pulsa Deploy.

No hacen falta variables de entorno para esta Fase 1.

## 5. Instalar en Android

1. Abre la URL HTTPS publicada en Chrome.
2. Abre el menú del navegador.
3. Selecciona **Instalar aplicación** o **Añadir a pantalla de inicio**.
4. Abre LingoWorld desde el icono instalado.

El service worker se registra en producción. La primera carga necesita conexión; el shell básico puede abrirse después sin conexión, pero las funciones de IA aún no existen.

## 6. Supabase y Gemini

No se conectan todavía. Esta fase no necesita claves.

En una fase posterior:
- La URL y la clave `anon` de Supabase pueden estar en variables `VITE_SUPABASE_*`; la seguridad real dependerá de RLS.
- La clave privada de Gemini debe estar exclusivamente en variables de entorno del backend de Vercel. Nunca usar `VITE_GEMINI_API_KEY`.
- No almacenar secretos en GitHub.

## Alcance y limitaciones de esta fase

Incluye una portada interactiva, selección local de nivel, diseño móvil y base PWA. El nivel seleccionado no se guarda todavía en una cuenta. El escenario 3D que se ve es una ilustración CSS provisional, no un mundo Three.js. Las conversaciones, autenticación, persistencia, audio y modelos 3D reales se implementarán en fases posteriores.

## Pruebas de aceptación

- `npm run build` termina sin errores.
- La portada se adapta a pantallas de 320 px y superiores.
- El menú móvil abre y cierra.
- Se puede seleccionar A1–C2.
- La aplicación se publica en Vercel.
- Chrome Android ofrece instalar la PWA.
- No existen claves privadas en el repositorio ni en el bundle del navegador.


## Correcciones para Vercel

Se agregaron `@types/react` y `@types/react-dom` y el archivo
`src/vite-env.d.ts` con la referencia `vite/client`. Se conserva
`strict: true`.

Para publicar: extrae el ZIP y sube el contenido de esta carpeta a la raíz
del repositorio GitHub conectado a Vercel. No subas `node_modules` ni `dist`.
