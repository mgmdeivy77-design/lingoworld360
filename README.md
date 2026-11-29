# LingoWorld AI — Fase 5

## Tutor conversacional con IA

Esta entrega amplía la Fase 4 sin eliminar la conversación guiada original. Desde Coffee Shop → Conversación guiada puedes elegir **Conversar libremente con Sarah (IA)**.

### Incluye
- Chat de texto abierto con Sarah en el escenario Coffee Shop.
- Instrucciones pedagógicas ajustadas al nivel CEFR y a los idiomas del perfil.
- Traducción al idioma nativo, retroalimentación, corrección sugerida y explicación breve.
- Gemini como proveedor principal y OpenAI como respaldo automático si Gemini falla.
- Claves API exclusivamente en una función serverless de Vercel (`/api/tutor`).
- Límites de entrada, historial y tokens de salida; timeout por proveedor y limitación básica de solicitudes por instancia.
- La conversación guiada anterior continúa disponible.

## Configuración de Vercel

En el proyecto de Vercel abre **Settings → Environment Variables** y verifica/agrega estas variables privadas para Production, Preview y Development: 

- `GEMINI_API_KEY` — clave de Google AI Studio.
- `OPENAI_API_KEY` — clave de OpenAI.

Opcionales (tienen valores predeterminados):
- `GEMINI_MODEL` = `gemini-3.5-flash-lite` (modelo Flash-Lite de bajo costo)
- `OPENAI_MODEL` = `gpt-4.1-mini`

Después de guardar o cambiar variables, ejecuta un nuevo deployment. Nunca agregues estas claves al código del navegador, al repositorio público ni a variables con prefijo `VITE_`. El archivo `.env.example` solo documenta los nombres; no pongas claves reales allí.

## Arquitectura del gateway

1. El navegador envía el mensaje a `/api/tutor`.
2. Vercel ejecuta `api/tutor.ts`; las claves permanecen en el servidor y Gemini se autentica mediante el encabezado `x-goog-api-key`, no en la URL.
3. El gateway intenta Gemini primero.
4. Si Gemini no está configurado o falla, intenta OpenAI.
5. Si ambos fallan, devuelve un error controlado sin exponer respuestas internas ni claves.

No se instala un SDK de proveedor: se usan las APIs REST desde el servidor para mantener la dependencia ligera.

## Límites y seguridad pendientes antes de producción

Esta fase **no** incorpora todavía cuentas de usuario, base de datos, cuotas globales persistentes, presupuesto monetario diario, panel administrativo ni medición contable exacta de tokens/costos. El limitador incluido es por instancia de función y puede reiniciarse o no compartirse entre instancias serverless; no debe considerarse una barrera de gasto global. Para producción pública se debe añadir autenticación y cuotas persistentes (por ejemplo, con Supabase/RLS y control transaccional) antes de abrir el endpoint sin restricciones.

La app registra el tiempo de práctica como estimación de la sesión, no como cronómetro exacto. El tutor de esta fase es de texto: voz, reconocimiento de voz y personajes animados quedan para fases posteriores.

## Despliegue

1. Descarga y extrae el ZIP.
2. Sustituye en GitHub todos los archivos del proyecto por los de esta entrega, incluyendo la carpeta `api/`.
3. Comprueba las dos variables API en Vercel.
4. Haz commit y espera el deployment.
5. Abre Coffee Shop → Conversación guiada → Conversar libremente con Sarah (IA).

## Pruebas de aceptación

- El build de Vercel termina correctamente.
- El chat responde a un mensaje en inglés.
- La respuesta incluye traducción y retroalimentación.
- Una respuesta correcta no recibe correcciones inventadas.
- Un error del proveedor principal activa el respaldo cuando está configurado.
- Si ambos proveedores fallan, aparece un mensaje controlado.
- El endpoint no devuelve claves ni errores internos.
- La conversación guiada y las funciones anteriores siguen operativas en Android y escritorio.

## Desarrollo local

`npm install` y `npm run dev` sirven para la interfaz. Para probar `/api/tutor` localmente se requiere Vercel CLI (`vercel dev`) y las variables privadas en un entorno local seguro.


## Fase 6 · Vocabulario personal y repetición espaciada

Esta actualización conserva las funciones de las fases 1–5.1 e incorpora una sección **Mi vocabulario**:

- Guardar palabras o expresiones, significado y ejemplo.
- Repasar mediante tarjetas de recuerdo activo.
- Calificar cada recuerdo como Otra vez, Difícil, Bien o Fácil.
- Programar repasos locales: 10 minutos para «Otra vez»; intervalos progresivos para las demás valoraciones.
- Buscar y eliminar elementos de la colección.
- Persistir la colección en el almacenamiento local del navegador.

**Limitación importante:** esta primera entrega no sincroniza vocabulario entre dispositivos ni lo extrae automáticamente de las conversaciones con Sarah. Tampoco mide dominio lingüístico; el algoritmo de intervalos es deliberadamente sencillo y sirve como apoyo de estudio.

### Despliegue
1. Descomprime el ZIP y sube el contenido al repositorio de GitHub que ya conecta con Vercel, sustituyendo los archivos de la versión anterior.
2. Vercel debe iniciar un nuevo despliegue automáticamente.
3. No cambies las variables `GEMINI_API_KEY`, `OPENAI_API_KEY`, `GEMINI_MODEL` ni `OPENAI_MODEL`.
4. Abre la aplicación y entra en **Mi vocabulario**. Añade una palabra de prueba, recarga la página y confirma que permanece guardada.
5. Repasa la tarjeta y prueba las cuatro valoraciones. Comprueba que el contador de pendientes y la fecha de próximo repaso se actualizan.

La colección queda en el navegador/dispositivo actual. No borres los datos del sitio durante la prueba.
