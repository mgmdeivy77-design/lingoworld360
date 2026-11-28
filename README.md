# LingoWorld AI · Fase 3

## Novedades
- Se conserva la navegación, el perfil y el progreso local de la Fase 2.
- Se incorpora una primera escena 3D interactiva: Coffee Shop.
- La escena se renderiza con Three.js mediante React Three Fiber y componentes de Drei.
- Incluye controles de órbita para rotar y acercar/alejar la cámara.
- Cuatro puntos interactivos presentan vocabulario y expresiones contextualizadas: mostrador, menú, mesa y entrada.
- El módulo 3D se carga de forma diferida para no añadir su peso a las pantallas que no lo necesitan.
- Se actualiza la versión de caché del Service Worker para evitar conservar el shell anterior.

## Instalación y despliegue
1. Reemplaza los archivos del repositorio por el contenido de este ZIP.
2. Confirma que `package.json` incluye `three`, `@react-three/fiber`, `@react-three/drei` y `@types/three`.
3. Sube los cambios a GitHub. Vercel ejecutará `npm install` y `npm run build`.
4. Abre la aplicación desde un móvil Android y entra en Explorar mundo → Coffee Shop.

## Pruebas de aceptación
- La aplicación inicia y conserva los datos locales existentes.
- Las cuatro secciones de navegación siguen funcionando.
- Coffee Shop abre una escena 3D y permite rotar y acercar la vista.
- Los cuatro puntos brillantes abren tarjetas con frases en inglés y traducción.
- El botón «Volver a explorar» regresa a la lista de escenarios.
- Airport, Shopping y City Walk permanecen marcados como próximos; no simulan todavía experiencias funcionales.
- Verificar el funcionamiento en Android, especialmente el rendimiento y el consumo de memoria.

## Dependencias principales
- React 18 + TypeScript + Vite
- Three.js 0.172
- React Three Fiber 8
- Drei 9

## Límites de esta fase
Esta fase no incluye todavía modelos GLB externos, personaje animado, desplazamiento libre del avatar, voz, tutor IA ni sincronización en la nube. La escena se construye con geometría 3D procedural para mantener el paquete ligero y evitar depender de recursos externos. Esas capacidades se incorporarán después de validar el rendimiento de esta primera escena.

## Validación técnica
El código fuente y el ZIP se entregan preparados para instalar dependencias y compilar en Vercel. La compilación local no se pudo ejecutar en el entorno de preparación porque la instalación de dependencias no terminó; por tanto, el primer `Deployment` de Vercel debe considerarse una validación pendiente, no una compilación ya verificada.
