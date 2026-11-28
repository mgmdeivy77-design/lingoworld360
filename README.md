# LingoWorld AI — Fase 2

Aplicación PWA con React, TypeScript y Vite.

## Ejecutar localmente
Requiere Node.js 20+ y npm.
```bash
npm install
npm run dev
```

## Comprobar antes de publicar
```bash
npm run typecheck
npm run build
```

## Publicar
1. Extrae el ZIP.
2. Sube todo el contenido de esta carpeta a la raíz del repositorio GitHub conectado a Vercel, reemplazando los archivos de la Fase 1.
3. Confirma los cambios en la rama de producción.
4. Vercel realizará un nuevo despliegue.

## Funciones de esta fase
- Navegación: Inicio, Mi aprendizaje, Explorar mundo y Mi perfil.
- Perfil editable: nombre, idioma nativo, idioma objetivo, nivel A1–C2, objetivo diario y motivación.
- Persistencia local del perfil y del progreso mediante localStorage.
- Panel de objetivos y actividades de demostración.
- PWA básica y diseño adaptable a Android.

## Límites conocidos
- No hay cuentas ni sincronización entre dispositivos. Los datos permanecen en el navegador/dispositivo.
- Los escenarios y actividades son demostrativos; tutor IA, voz, conversaciones y personajes 3D se implementarán en fases posteriores.
- No se necesitan claves API ni variables de entorno en esta fase.
