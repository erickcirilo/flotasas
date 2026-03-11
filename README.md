# FlotaSAS — Solicitud de Vehículos de Flota

App interna para gestión de solicitudes y devoluciones de vehículos de flota.  
Área SAS · División Flota — The Church of Jesus Christ of Latter-day Saints.

## Deploy en Vercel

### Opción A — Desde GitHub (recomendado)
1. Subí esta carpeta a un repositorio GitHub
2. Ingresá a [vercel.com](https://vercel.com) → **Add New Project**
3. Importá el repositorio
4. Vercel detecta automáticamente Create React App
5. Click **Deploy** — listo

### Opción B — Vercel CLI
```bash
npm install -g vercel
cd flotasas
npm install
vercel
```

## Desarrollo local
```bash
npm install
npm start
```

## Notas
- En producción, reemplazar `CORPORATE_SESSION` en `App.jsx` con la integración SSO corporativa.
- Fuentes institucionales (McKay Pro / Zoram): reemplazar las referencias en `@font-face` cuando estén disponibles.
