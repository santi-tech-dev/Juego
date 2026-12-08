# OPERACIÓN FORENSE: INCIDENTE CRÍTICO

Videojuego web individual de toma de decisiones forenses del **Laboratorio de Análisis Digital**, basado en el caso **Operación LiDAR (`GF06-2026-02`)**.

## Tecnologías

- **Frontend**: React, TypeScript, Vite, CSS moderno, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, Zod, Helmet, Express Rate Limit.
- **Base de datos**: Firebase Cloud Firestore (`firebase-admin`).
- **Despliegue**: Render Blueprint (`render.yaml`) con Web Service unificado (API + Frontend compilado).

## Requisitos previos

- Node.js 20+
- Un proyecto en **Firebase** con **Cloud Firestore** habilitado y una cuenta de servicio (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`).

## Instalación y desarrollo local

1. Instalar dependencias:
   ```bash
   npm run install:all
   ```
2. Copiar `.env.example` a `.env` y completar las credenciales de Firebase (si se dejan vacías en desarrollo, el servidor usa un almacén local en memoria para demo rápida).
3. Compilar o ejecutar en modo desarrollo:
   ```bash
   npm run build
   npm run start
   ```
   O en desarrollo con recarga en vivo:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Despliegue en Render

1. Sube el repositorio a GitHub.
2. En Render, selecciona **New + → Blueprint** y conecta el repositorio.
3. Render leerá `render.yaml` y te pedirá ingresar `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY` (desde **Firebase Console → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada**).
4. Verifica `/health` (debe responder `200 OK` con `"database": "firestore"`).
