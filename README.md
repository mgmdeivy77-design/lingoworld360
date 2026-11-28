# LingoWorld AI · Fase 4

## Objetivo
Incorporar una primera experiencia de conversación guiada dentro del escenario Coffee Shop, manteniendo la navegación, el perfil, el progreso local y la escena 3D de la Fase 3.

## Novedades
- Nuevo flujo «Iniciar conversación» desde el escenario 3D Coffee Shop.
- Conversación contextual con Sarah, la barista, dividida en cinco intercambios.
- Tres respuestas posibles por turno, con traducción y retroalimentación pedagógica inmediata.
- Pistas opcionales, avance por turnos, indicador de progreso y resumen final.
- Registro de una actividad y cinco minutos en el progreso local al completar la práctica.
- Reinicio para repetir la conversación y retorno al escenario 3D.
- Módulo de conversación cargado de forma diferida.
- No requiere API Keys ni servicios externos.

## Instalación y despliegue
1. Descarga y extrae el ZIP.
2. Reemplaza el contenido del repositorio GitHub conectado a Vercel por estos archivos.
3. Haz commit/push y espera a que Vercel termine el despliegue.
4. Entra en Explorar mundo → Coffee Shop → Iniciar conversación.

## Pruebas de aceptación
- La aplicación inicia y conserva el perfil y progreso guardados en el dispositivo.
- Coffee Shop sigue mostrando el entorno 3D y sus cuatro puntos interactivos.
- El botón «Iniciar conversación» abre la práctica con Sarah.
- Cada turno permite seleccionar una sola respuesta.
- Se muestra retroalimentación correcta o correctiva y se puede continuar.
- La pista se puede mostrar y ocultar.
- Al completar los cinco turnos aparece el resumen con puntuación.
- Completar la práctica registra una actividad y cinco minutos en Mi aprendizaje.
- Se puede repetir la práctica y volver al escenario.
- Comprobar la experiencia en Android, en orientación vertical y horizontal.

## Límites deliberados
Las respuestas de Sarah están predefinidas. Esta fase no incluye generación de respuestas con IA, conversación libre, reconocimiento de voz, síntesis de voz, evaluación de pronunciación ni persistencia en la nube. La integración del tutor IA se reserva para la Fase 5; la voz se incorporará después de validar el flujo conversacional y definir sus permisos y costos.

## Dependencias
React 18, TypeScript, Vite, Three.js, React Three Fiber, Drei y Lucide React. No se añaden dependencias nuevas en esta fase.
