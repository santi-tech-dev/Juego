# Arquitectura y Diseño Forense — Operación Forense: Incidente Crítico

## 1. Fundamentación Documental (Laboratorio de Análisis Digital)

El sistema implementa una simulación interactiva basada en el expediente académico **Operación LiDAR (Caso GF06-2026-02)**, desarrollado por el **Grupo 6** sobre la organización ficticia **AndesDrive Technologies S.A.**

### Artefactos y herramientas reales reflejados
- **Dispositivo examinado (`USB_X`)**: `hp v165w USB Device`, serie `04150300000000001452`, `physical_id: USBSTOR\DISK&VEN_HP&PROD_V165W&REV_1100\04150300000000001452&0`, unidad `E:`, volumen `ESD-USB` (`96515864`), MBR, ~7.788 MB.
- **Monitor de supervisión**: `ANDESDRIVE – USB DLP Monitor` (Python 3.14), salida `CRONOLOGIA_Y_MATRIZ_EVENTOS.csv` y `usb_events_20261206_125702.json` (`source: WINDOWS_USB_MONITOR`), sin alertas DLP automáticas.
- **Adquisición forense**: `Exterro FTK Imager 8.3.1.6`, imagen `GP6-01.E01`..`.E04` con hashes MD5 (`d39ea1f2d9cb9a0895a4589aaf6ab13b`) y SHA-1 (`ff1760e4a90b3843009d0479c988f4eb8b69bdc5`) verificados, y limitación documentada por ausencia de bloqueador físico de escritura.
- **Examen forense**: `Autopsy 4.23` para análisis de sistema de archivos, metadatos, elementos eliminados (`12:48`) y re-copia parcial (`12:49`).
- **Referencias metodológicas**: ISO/IEC 27037:2012, ISO/IEC 27041:2015, ISO/IEC 27042:2015, ISO/IEC 27043:2015 y NIST SP 800-86.

## 2. Arquitectura Técnica

- **Frontend**: React 19 + TypeScript + Vite + Lucide Icons + CSS moderno (tema SOC oscuro).
- **Backend**: Node.js + Express + TypeScript. Sirve la API REST (`/api/*`), `/health` y los estáticos compilados de `frontend/dist`.
- **Persistencia**: PostgreSQL + Prisma ORM (`prisma/schema.prisma` y migraciones en `prisma/migrations/`).

## 3. Reglas del Motor de Juego

- **12 situaciones** en **4 fases** (`DETECCION`, `ANALISIS`, `EVIDENCIAS`, `INCIDENTE_CRITICO`).
- **Temporizador de 15 segundos** validado en el servidor mediante `currentQuestionStartedAt`.
- **Puntuación calculada en backend**:
  - Acierto: `+100`
  - Velocidad: hasta `+50`
  - Racha de 3: `+100` (sin duplicar)
  - Racha de 5: `+200` (sin duplicar)
  - Error: `-50`
  - Tiempo agotado: `-75`
- **Decisiones encadenadas**: errores previos ajustan el contexto de preguntas posteriores; aciertos críticos desbloquean evidencias (`E-002`, `E-004`, `E-AUTOPSY`, `E-EXPEDIENTE`).
