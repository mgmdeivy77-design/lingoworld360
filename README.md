# LingoWorld AI — Fase 7.3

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


## Fase 6.1 · Integración de vocabulario con Sarah

Esta actualización añade acciones dentro del chat para guardar una expresión escrita por el estudiante o una corrección sugerida por Sarah directamente en **Mi vocabulario**. Se reutiliza la colección local existente (`lingoworld-vocabulary-v1`), por lo que no se crea una segunda biblioteca ni se modifican los elementos guardados. Si la expresión ya existe, se evita duplicarla.

## Fase 7.1 · Registro de evidencias de aprendizaje

- Registra la intervención escrita/enviada por el estudiante y la respuesta satisfactoria de Sarah.
- Guarda la corrección sugerida y la retroalimentación cuando existen.
- Clasifica inicialmente cada evidencia como gramática, vocabulario, expresión o general mediante reglas transparentes y sencillas.
- Incluye la pantalla **Mis evidencias**, con filtros, contadores y eliminación individual o total.
- Solo se registra una intervención después de que el usuario la envía y el servidor devuelve una respuesta correcta. El texto provisional del micrófono no se registra.
- El almacenamiento es local, limitado a las 1,000 evidencias más recientes.

**Límite pedagógico:** una respuesta sin corrección no equivale a una respuesta perfecta. La categoría automática es orientativa y no representa un diagnóstico de competencia ni una medición validada de dominio. Esta fase recopila evidencias; no infiere todavía dificultades persistentes ni adapta el plan de estudio.

### Validación recomendada

1. Enviar un mensaje a Sarah y comprobar que aparece una evidencia en **Mis evidencias**.
2. Dictar una respuesta, corregir la transcripción y enviarla; verificar que solo se registra el texto enviado.
3. Guardar una expresión y una corrección desde el chat; comprobar que aparecen en **Mi vocabulario** tras recargar.
4. Eliminar una evidencia y luego probar el filtro de categorías.
5. Confirmar que la conversación IA, voz, vocabulario, escenario 3D y perfil siguen funcionando.

Los registros se guardan en el navegador/dispositivo actual; todavía no existe sincronización entre dispositivos ni cuentas de usuario.


## Fase 7.1.1 · Adaptación responsive integral

- Amplía el área útil en monitores grandes sin estirar indefinidamente los bloques de lectura.
- Ajusta la distribución para laptops y pantallas intermedias.
- Convierte la navegación lateral en menú desplegable en tabletas y móviles.
- Reorganiza paneles, formularios, tarjetas y controles para evitar compresión y desbordamientos horizontales.
- Ajusta el escenario 3D y las áreas de conversación para ocupar el ancho disponible.
- Incrementa la versión de caché del service worker para que el navegador solicite los estilos actualizados.

**Alcance de verificación:** se revisaron los puntos de quiebre y las reglas CSS del proyecto y se incorporaron ajustes específicos. No se pudo ejecutar la compilación de producción en este entorno porque la instalación de dependencias no terminó; por tanto, la compilación y la comprobación visual real en diferentes resoluciones deben confirmarse en el despliegue Preview de Vercel.

### Prueba responsive recomendada

Comprobar al menos 1920×1080, 1440×900, 1366×768, 1024×768, 820×1180, 768×1024, 390×844 y 320×640. Revisar que no aparezca desplazamiento horizontal, que el menú se abra y cierre correctamente y que el chat, vocabulario, evidencias y escena 3D sigan siendo utilizables.


## Actualización 7.1.1 — corrección de diseño adaptable y despliegue

- Se corrigió el ancho del contenedor principal en escritorio: ahora descuenta el ancho real de la barra lateral fija, evitando que el contenido se extienda fuera del viewport y quede cortado.
- Se reorganizaron los puntos de quiebre para escritorio, tabletas y móviles; la navegación lateral pasa a menú superpuesto hasta 900 px.
- Se añadieron límites de ancho mínimo, ajuste de columnas y control de desbordamiento para paneles, formularios, conversación, vocabulario y evidencias.
- El panel informativo del escenario 3D puede desplazarse internamente si su contenido supera la altura disponible.
- Se actualizó el indicador visible a “FASE 7.1.1 RESPONSIVE”, el paquete a 0.5.2 y la caché del service worker a v7.
- `vercel.json` especifica `npm install`, `npm run build` y `dist` como salida.

### Publicación correcta en Vercel

1. Extrae el ZIP y entra en la carpeta `lingoworld360-main`.
2. Sube **el contenido de esa carpeta** a la raíz del repositorio conectado a Vercel (donde deben quedar `package.json`, `src/`, `public/` y `vercel.json`). No subas solamente el archivo ZIP ni dejes una carpeta anidada adicional, salvo que configures esa carpeta como Root Directory en Vercel.
3. Confirma que el nuevo commit aparece en GitHub y que Vercel crea un deployment nuevo.
4. En Vercel, revisa que el deployment use el commit nuevo y que el build ejecute `npm run build`. Si falla, revisa el log; la aplicación anterior puede seguir publicada mientras no se complete el deployment nuevo.
5. Después de publicar, realiza una recarga forzada (Ctrl+F5) o cierra y vuelve a abrir la PWA para que el navegador active la nueva caché.

**Identificador visual de aquella entrega:** el pie de la barra lateral y la pestaña del navegador fueron actualizados posteriormente en fases 7.2 y 7.3.

## Fase 7.2 · Panel de progreso basado en datos reales disponibles

Esta fase actualiza **Mi aprendizaje** para presentar indicadores derivados de los datos que la aplicación sí registra:

- Interacciones confirmadas con Sarah.
- Actividad de conversación de los últimos siete días.
- Días con conversación registrada y racha consecutiva calculada a partir de esas fechas.
- Distribución de las categorías asignadas automáticamente a las evidencias.
- Palabras y expresiones guardadas, pendientes de repaso y cantidad acumulada de repasos.
- Interacciones recientes y si Sarah ofreció una sugerencia de corrección.

**Límites de interpretación:** las categorías son automáticas y orientativas; no diagnostican dificultades ni miden competencia. Una sugerencia de Sarah no equivale necesariamente a un error. El proyecto todavía no registra duración real de sesiones ni dispone de una evaluación validada de comprensión, pronunciación, escritura o conversación. Por eso el panel no inventa minutos, porcentajes de dominio ni puntuaciones de nivel.

Los datos siguen almacenándose localmente en el navegador y dispositivo. Esta fase no incorpora cuentas, sincronización ni base de datos.


## Fase 7.3 · Evaluación formativa del idioma

Esta versión incorpora una evaluación inicial de 12 preguntas para inglés, organizada en cuatro áreas: vocabulario, gramática, construcción de oraciones y comprensión lectora. Presenta puntaje general, resultados por área, revisión explicada de respuestas e historial local de hasta 30 intentos.

**Alcance y límites:** es una prueba formativa propia, no estandarizada ni validada como instrumento psicométrico o certificación MCER/CEFR. No mide pronunciación, conversación espontánea ni comprensión auditiva. El resultado describe únicamente el desempeño en los ejercicios incluidos. La evaluación se desactiva si el idioma objetivo del perfil no es inglés, para no presentar ejercicios de un idioma incorrecto. Los intentos se almacenan en el navegador del dispositivo.
