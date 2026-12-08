import 'dotenv/config';
import { StoredQuestion } from '../types/game.types';
import { getDataStore } from './store';

const CASE_QUESTIONS: StoredQuestion[] = [
  // ======================== FASE 1: DETECCIÓN (Q1 - Q3) ========================
  {
    id: 'q01',
    orderIndex: 1,
    scenarioCode: 'SCN-01-DETECCION-USB',
    scenarioTitle: 'Conexión USB detectada en PC-DEV-07',
    scenarioDescription:
      'El monitor Python "ANDESDRIVE – USB DLP Monitor" registra una conexión en E: (hp v165w), pero sin alerta DLP.',
    evidenceData: {
      artifact: 'ANDESDRIVE – USB DLP Monitor',
      logSnippet: [
        '12:33:57 | USB_CONNECTED | user: Daniel | E: (hp v165w)',
        'Alerta DLP: Ninguna (el monitor no genera alertas)',
      ],
    },
    phase: 'DETECCION',
    statement: '¿Qué demuestra este registro por sí solo?',
    altContextIfWrong: null,
    explanation:
      'La ausencia de alerta DLP no descarta copia de archivos, y la sola conexión no prueba autoría ni qué se copió.',
    difficulty: 1,
    isCritical: false,
    specialEvent: 'ACTIVIDAD_SOSPECHOSA',
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q01_a',
        label: 'A',
        text: 'Solo que USB_X se conectó; no prueba copia ni autoría.',
        isCorrect: true,
        consequence: 'Correcto: separas el hecho observado de suposiciones.',
      },
      {
        id: 'q01_b',
        label: 'B',
        text: 'Que no hubo fuga porque no saltó alerta DLP.',
        isCorrect: false,
        consequence: 'Error: la herramienta de laboratorio no emite alertas DLP.',
      },
      {
        id: 'q01_c',
        label: 'C',
        text: 'Que Daniel robó planos LiDAR en ese segundo.',
        isCorrect: false,
        consequence: 'Error: USB_CONNECTED no registra archivos ni intención.',
      },
      {
        id: 'q01_d',
        label: 'D',
        text: 'Que el servidor central fue comprometido.',
        isCorrect: false,
        consequence: 'Error: no hay evidencia de acceso a servidores.',
      },
    ],
  },
  {
    id: 'q02',
    orderIndex: 2,
    scenarioCode: 'SCN-02-ADQUISICION-FTK',
    scenarioTitle: 'Adquisición de USB_X sin write-blocker',
    scenarioDescription:
      'Vas a adquirir USB_X con FTK Imager 8.3, pero no tienes bloqueador físico de escritura.',
    evidenceData: {
      artifact: 'FTK Imager 8.3.1.6 · ISO/IEC 27037',
      logSnippet: [
        'Dispositivo: hp v165w (7788 MB, MBR)',
        'Condición: Sin bloqueador físico de escritura',
      ],
    },
    phase: 'DETECCION',
    statement: '¿Cómo debes proceder con la evidencia?',
    altContextIfWrong:
      'Atención: tu decisión previa dejó dudas en la detección. Aplica el protocolo estricto de adquisición.',
    explanation:
      'Debes generar imagen física E01 con FTK Imager, verificar hashes y documentar la falta de write-blocker como limitación.',
    difficulty: 2,
    isCritical: true,
    specialEvent: 'NUEVA_EVIDENCIA',
    unlocksEvidenceCode: 'E-002',
    unlocksEvidenceData: {
      code: 'E-002',
      title: 'Reporte FTK Imager (GP6-01.E01.txt)',
      source: 'FTK Imager 8.3.1.6',
      summary: 'Imagen GP6-01.E01 (7788 MB) adquirida con MD5 y SHA-1 verificados.',
      technicalDetails: [
        'MD5: d39ea1f2d9cb9a0895a4589aaf6ab13b (verified)',
        'SHA1: ff1760e4a90b3843009d0479c988f4eb8b69bdc5 (verified)',
        'Limitación: adquisición sin bloqueador físico de escritura.',
      ],
    },
    options: [
      {
        id: 'q02_a',
        label: 'A',
        text: 'Crear imagen E01, verificar hashes y anotar la limitación.',
        isCorrect: true,
        consequence: 'Excelente: preservas la evidencia y desbloqueas GP6-01.E01.txt.',
      },
      {
        id: 'q02_b',
        label: 'B',
        text: 'Copiar las carpetas manualmente en Windows.',
        isCorrect: false,
        consequence: 'Error: pierdes metadatos y archivos eliminados.',
      },
      {
        id: 'q02_c',
        label: 'C',
        text: 'Anotar en el acta que sí usaste bloqueador físico.',
        isCorrect: false,
        consequence: 'Error grave: alterar hechos invalida la cadena de custodia.',
      },
      {
        id: 'q02_d',
        label: 'D',
        text: 'Abrir los archivos directo desde la USB original.',
        isCorrect: false,
        consequence: 'Error: contaminas fechas de acceso del dispositivo original.',
      },
    ],
  },
  {
    id: 'q03',
    orderIndex: 3,
    scenarioCode: 'SCN-03-INTEGRIDAD-IMAGEN',
    scenarioTitle: 'Verificación de hashes de GP6-01.E01',
    scenarioDescription:
      'FTK Imager termina la copia y muestra que los hashes Computed, Stored y Report coinciden en MD5 y SHA-1.',
    evidenceData: {
      artifact: 'GP6-01.E01.txt',
      logSnippet: [
        'MD5  Computed/Stored: d39ea1f2d9cb9a0895a4589aaf6ab13b : verified',
        'SHA1 Computed/Stored: ff1760e4a90b3843009d0479c988f4eb8b69bdc5 : verified',
      ],
    },
    phase: 'DETECCION',
    statement: '¿Qué garantiza esta coincidencia de hashes?',
    altContextIfWrong:
      'Nota: sin el reporte E-002 desbloqueado, valida los hashes directo desde la consola de verificación.',
    explanation:
      'Confirma que la imagen GP6-01.E01 es una copia exacta e inalterada de los sectores leídos de USB_X.',
    difficulty: 1,
    isCritical: false,
    specialEvent: null,
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q03_a',
        label: 'A',
        text: 'Que la imagen E01 es íntegra y no sufrió alteraciones.',
        isCorrect: true,
        consequence: 'Correcto: integridad criptográfica verificada.',
      },
      {
        id: 'q03_b',
        label: 'B',
        text: 'Que la USB nunca fue modificada antes del examen.',
        isCorrect: false,
        consequence: 'Error: el hash valida la copia, no el pasado de la USB.',
      },
      {
        id: 'q03_c',
        label: 'C',
        text: 'Que los archivos internos están cifrados.',
        isCorrect: false,
        consequence: 'Error: MD5 y SHA-1 verifican integridad, no cifrado.',
      },
      {
        id: 'q03_d',
        label: 'D',
        text: 'Que ya puedes desechar la USB física original.',
        isCorrect: false,
        consequence: 'Error: la evidencia física E-001 siempre se conserva.',
      },
    ],
  },

  // ======================== FASE 2: ANÁLISIS (Q4 - Q6) ========================
  {
    id: 'q04',
    orderIndex: 4,
    scenarioCode: 'SCN-04-LOGS-CSV-JSON',
    scenarioTitle: 'Logs CSV y JSON con eventos repetidos',
    scenarioDescription:
      'Los archivos originales CSV y JSON muestran pruebas previas (prueba_debounce_01.txt) y filas repetidas en milisegundos.',
    evidenceData: {
      artifact: 'usb_events_20261206_125702.json',
      logSnippet: [
        '10:48:59 FILE_RENAMED  prueba_debounce_01.txt',
        '10:49:10 FILE_MODIFIED prueba_debounce_01.txt (x5 en 7ms)',
      ],
    },
    phase: 'ANALISIS',
    statement: '¿Cómo debes manejar estos logs antes de filtrarlos?',
    altContextIfWrong: null,
    explanation:
      'Los originales CSV y JSON nunca se editan; siempre se trabaja sobre una copia documentada.',
    difficulty: 1,
    isCritical: false,
    specialEvent: null,
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q04_a',
        label: 'A',
        text: 'Conservar los originales intactos y filtrar en una copia.',
        isCorrect: true,
        consequence: 'Correcto: preservas la trazabilidad del registro original.',
      },
      {
        id: 'q04_b',
        label: 'B',
        text: 'Borrar las filas repetidas directo en el CSV original.',
        isCorrect: false,
        consequence: 'Error: alteras la evidencia original y su hash.',
      },
      {
        id: 'q04_c',
        label: 'C',
        text: 'Descartar todo el JSON por tener pruebas previas.',
        isCorrect: false,
        consequence: 'Error: los eventos reales de las 12:43 están ahí mismo.',
      },
      {
        id: 'q04_d',
        label: 'D',
        text: 'Renombrar el archivo original sin registrar su hash.',
        isCorrect: false,
        consequence: 'Error: rompes la correspondencia con los anexos.',
      },
    ],
  },
  {
    id: 'q05',
    orderIndex: 5,
    scenarioCode: 'SCN-05-RAFAGA-1243',
    scenarioTitle: 'Copia de 4 carpetas LiDAR a las 12:43',
    scenarioDescription:
      'Entre 12:43:09 y 12:43:11 se registran eventos FILE_CREATED con SHA-256 para diseños, modelos 3D, firmware y costos en E:\\.',
    evidenceData: {
      artifact: 'CRONOLOGIA_Y_MATRIZ_EVENTOS.csv',
      logSnippet: [
        '12:43:09 FILE_CREATED E:\\04_DOCUMENTACION_INTERNA\\COSTOS_COMPONENTES_LX.csv',
        '12:43:11 FILE_CREATED E:\\03_FIRMWARE\\CONTROLADOR_LIDAR_DEMO.ino',
      ],
    },
    phase: 'ANALISIS',
    statement: '¿Qué acreditan exactamente estos eventos FILE_CREATED?',
    altContextIfWrong:
      'Advertencia: analiza con cuidado qué prueban realmente los eventos FILE_CREATED.',
    explanation:
      'Prueban la creación/escritura de esos archivos en E:\\ a esa hora, pero no demuestran por sí solos quién operó el equipo ni fuga externa.',
    difficulty: 2,
    isCritical: true,
    specialEvent: 'NUEVA_EVIDENCIA',
    unlocksEvidenceCode: 'E-004',
    unlocksEvidenceData: {
      code: 'E-004',
      title: 'Inventario USB_X (13 archivos críticos)',
      source: 'INVENTARIO_ARCHIVOS_USB_X.csv',
      summary: 'Se identifican 4 carpetas técnicas LiDAR escritas en E:\\ con sus SHA-256.',
      technicalDetails: [
        '01_DISENOS_LIDAR (3 archivos)',
        '02_MODELOS_3D (2 archivos)',
        '03_FIRMWARE (3 archivos)',
        '04_DOCUMENTACION_INTERNA (4 archivos) + Inventario',
      ],
    },
    options: [
      {
        id: 'q05_a',
        label: 'A',
        text: 'Escritura de archivos en USB_X, pero no autoría ni fuga externa.',
        isCorrect: true,
        consequence: 'Excelente: desbloqueas el inventario E-004.',
      },
      {
        id: 'q05_b',
        label: 'B',
        text: 'Que Daniel envió los planos por correo a un rival.',
        isCorrect: false,
        consequence: 'Error: el log USB no muestra envíos por red ni correo.',
      },
      {
        id: 'q05_c',
        label: 'C',
        text: 'Solo lectura de archivos sin escritura en la USB.',
        isCorrect: false,
        consequence: 'Error: FILE_CREATED con tamaño > 0 indica escritura.',
      },
      {
        id: 'q05_d',
        label: 'D',
        text: 'Que el monitor DLP bloqueó la transferencia.',
        isCorrect: false,
        consequence: 'Error: la herramienta solo observa, no bloquea.',
      },
    ],
  },
  {
    id: 'q06',
    orderIndex: 6,
    scenarioCode: 'SCN-06-CORRELACION-CAMPOS',
    scenarioTitle: 'Campos incompletos y zonas horarias',
    scenarioDescription:
      'Algunos eventos del JSON omiten "model" y "physical_id", aunque conservan "volume_serial: 96515864" y hora "-05:00".',
    evidenceData: {
      artifact: 'WINDOWS_USB_MONITOR vs FTK Imager',
      logSnippet: [
        'JSON: timestamp ...-05:00 | volume_serial: 96515864 | model: (omitido)',
        'FTK : Acquisition started 17:05:30 -05:00 (22:05:30Z)',
      ],
    },
    phase: 'ANALISIS',
    statement: '¿Cómo debes correlacionar estos registros?',
    altContextIfWrong: null,
    explanation:
      'Normaliza las horas a una misma zona horaria y agrupa los eventos por volume_serial (96515864), host y ventana de conexión.',
    difficulty: 2,
    isCritical: false,
    specialEvent: null,
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q06_a',
        label: 'A',
        text: 'Normalizar zona horaria y vincular por volume_serial 96515864.',
        isCorrect: true,
        consequence: 'Correcto: mantienes una línea de tiempo coherente.',
      },
      {
        id: 'q06_b',
        label: 'B',
        text: 'Descartar todos los registros donde falte "model".',
        isCorrect: false,
        consequence: 'Error: perderías la mitad de los eventos de archivo.',
      },
      {
        id: 'q06_c',
        label: 'C',
        text: 'Comparar horas locales -05:00 directo contra UTC.',
        isCorrect: false,
        consequence: 'Error: introducirías un desfase de 5 horas.',
      },
      {
        id: 'q06_d',
        label: 'D',
        text: 'Editar el JSON para rellenar los campos vacíos.',
        isCorrect: false,
        consequence: 'Error: nunca se modifican los registros originales.',
      },
    ],
  },

  // ======================== FASE 3: EVIDENCIAS (Q7 - Q9) ========================
  {
    id: 'q07',
    orderIndex: 7,
    scenarioCode: 'SCN-07-ELIMINACION-MASIVA',
    scenarioTitle: 'Borrado masivo a las 12:48',
    scenarioDescription:
      'Entre 12:48:15 y 12:48:21 se registran 18 eventos FILE_DELETED de las carpetas LiDAR, todos sin tamaño ni SHA-256.',
    evidenceData: {
      artifact: 'CRONOLOGIA_Y_MATRIZ_EVENTOS.csv',
      logSnippet: [
        '12:48:15 FILE_DELETED ARQ_SENSOR_LIDAR_v1.4.md | sha256: ""',
        '12:48:44 USB_DISCONNECTED hp v165w USB Device',
      ],
    },
    phase: 'EVIDENCIAS',
    statement: '¿Por qué falta el hash y qué herramienta analiza estos rastros?',
    altContextIfWrong: null,
    explanation:
      'Al borrarse el archivo ya no es legible para calcular su hash; los rastros eliminados se examinan en la imagen E01 con Autopsy 4.23.',
    difficulty: 2,
    isCritical: false,
    specialEvent: 'ALERTA_CRITICA',
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q07_a',
        label: 'A',
        text: 'Ya no es legible al borrarse; se analiza la imagen con Autopsy 4.23.',
        isCorrect: true,
        consequence: 'Correcto: pasas al examen forense en Autopsy 4.23.',
      },
      {
        id: 'q07_b',
        label: 'B',
        text: 'Porque se sobrescribieron los 7.7 GB con ceros en 6 segundos.',
        isCorrect: false,
        consequence: 'Error: sobrescribir 7.7 GB en USB toma varios minutos.',
      },
      {
        id: 'q07_c',
        label: 'C',
        text: 'Porque esos archivos nunca existieron en la USB.',
        isCorrect: false,
        consequence: 'Error: los logs de las 12:43 prueban que sí existieron.',
      },
      {
        id: 'q07_d',
        label: 'D',
        text: 'Hay que conectar la USB original y escribir en ella para verlos.',
        isCorrect: false,
        consequence: 'Error: escribir en la USB destruye los datos eliminados.',
      },
    ],
  },
  {
    id: 'q08',
    orderIndex: 8,
    scenarioCode: 'SCN-08-AUTOPSY-RECUPERACION',
    scenarioTitle: 'Examen en Autopsy 4.23 y re-copia 12:49',
    scenarioDescription:
      'Autopsy muestra contadores de "Deleted Files". Además, a las 12:49:01 vuelven a copiarse 03_FIRMWARE y 04_DOCUMENTACION_INTERNA.',
    evidenceData: {
      artifact: 'Autopsy 4.23 + Logs 12:49',
      logSnippet: [
        '12:48:49 USB_CONNECTED hp v165w',
        '12:49:01 FILE_CREATED  CONTROLADOR_LIDAR_DEMO.ino (986B)',
      ],
    },
    phase: 'EVIDENCIAS',
    statement: '¿Qué precaución exige el laboratorio sobre los contadores de Autopsy?',
    altContextIfWrong:
      'Alerta: valida con rigor qué archivos están realmente íntegros en Autopsy.',
    explanation:
      'Un contador de "Deleted Files" no equivale a recuperación íntegra: debe validarse contenido, fragmentación y hash.',
    difficulty: 2,
    isCritical: true,
    specialEvent: 'NUEVA_EVIDENCIA',
    unlocksEvidenceCode: 'E-AUTOPSY',
    unlocksEvidenceData: {
      code: 'E-AUTOPSY',
      title: 'Hallazgo Cruzado: Re-copia 12:49 y rastros borrados',
      source: 'Autopsy 4.23 + Logs JSON',
      summary: 'A las 12:49 se re-copiaron Firmware y Documentación; Diseños y Modelos 3D quedaron borrados.',
      technicalDetails: [
        'Activos 12:49: 03_FIRMWARE y 04_DOCUMENTACION_INTERNA',
        'Eliminados 12:48 sin re-copia: 01_DISENOS_LIDAR y 02_MODELOS_3D',
      ],
    },
    options: [
      {
        id: 'q08_a',
        label: 'A',
        text: 'No asumir recuperación total; verificar contenido y hash de cada archivo.',
        isCorrect: true,
        consequence: 'Excelente: desbloqueas el hallazgo cruzado de Autopsy.',
      },
      {
        id: 'q08_b',
        label: 'B',
        text: 'Reportar el contador de Autopsy como 100% recuperado.',
        isCorrect: false,
        consequence: 'Error: muchos archivos recuperados están parciales o vacíos.',
      },
      {
        id: 'q08_c',
        label: 'C',
        text: 'Ignorar la re-copia de las 12:49 por ser posterior al borrado.',
        isCorrect: false,
        consequence: 'Error: pierdes evidencia clave de archivos activos.',
      },
      {
        id: 'q08_d',
        label: 'D',
        text: 'Omitir la zona horaria y módulos de ingestión del caso.',
        isCorrect: false,
        consequence: 'Error: sin esos datos el análisis no es reproducible.',
      },
    ],
  },
  {
    id: 'q09',
    orderIndex: 9,
    scenarioCode: 'SCN-09-SHA256-ARCHIVOS',
    scenarioTitle: 'Mismo SHA-256 a las 12:43 y a las 12:49',
    scenarioDescription:
      'Los archivos re-copiados a las 12:49 tienen exactamente el mismo SHA-256 que los copiados a las 12:43.',
    evidenceData: {
      artifact: 'Cotejo SHA-256',
      logSnippet: [
        'COSTOS_COMPONENTES_LX.csv : f0f03b2a... (12:43 == 12:49)',
        'CONTROLADOR_LIDAR_DEMO.ino: 6e2d3608... (12:43 == 12:49)',
      ],
    },
    phase: 'EVIDENCIAS',
    statement: '¿Qué prueba la coincidencia exacta del hash SHA-256?',
    altContextIfWrong:
      'Nota: los logs CSV permiten comparar el SHA-256 de ambos instantes.',
    explanation:
      'Si dos archivos tienen el mismo SHA-256, su contenido binario es idéntico byte a byte.',
    difficulty: 1,
    isCritical: false,
    specialEvent: null,
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q09_a',
        label: 'A',
        text: 'Que el contenido binario es idéntico byte a byte.',
        isCorrect: true,
        consequence: 'Correcto: correspondencia criptográfica exacta.',
      },
      {
        id: 'q09_b',
        label: 'B',
        text: 'Que el archivo fue editado antes de re-copiarse.',
        isCorrect: false,
        consequence: 'Error: cualquier cambio mínimo alteraría el SHA-256.',
      },
      {
        id: 'q09_c',
        label: 'C',
        text: 'Que el archivo original en PC-DEV-07 fue borrado.',
        isCorrect: false,
        consequence: 'Error: el log USB no informa sobre el disco interno.',
      },
      {
        id: 'q09_d',
        label: 'D',
        text: 'Que FTK Imager usó SHA-256 en la imagen E01.',
        isCorrect: false,
        consequence: 'Error: FTK Imager verificó la E01 con MD5 y SHA-1.',
      },
    ],
  },

  // ======================== FASE 4: INCIDENTE CRÍTICO (Q10 - Q12) ========================
  {
    id: 'q10',
    orderIndex: 10,
    scenarioCode: 'SCN-10-HECHOS-VS-HIPOTESIS',
    scenarioTitle: 'Hechos comprobados vs. atribución personal',
    scenarioDescription:
      'La gerencia simulada exige culpar a "Daniel Herrera" por robo industrial basándose solo en user="Daniel" del log.',
    evidenceData: {
      artifact: 'ISO/IEC 27042:2015',
      logSnippet: [
        'Log: user="Daniel" en sesión Windows',
        'Alcance: No se analizó disco interno, RAM ni cámaras',
      ],
    },
    phase: 'INCIDENTE_CRITICO',
    statement: '¿Cómo clasificas la acusación de robo intencional contra Daniel?',
    altContextIfWrong: null,
    explanation:
      'Los logs prueban actividad en la sesión "Daniel", pero no autoría física ni intención; sigue siendo una hipótesis no demostrada.',
    difficulty: 2,
    isCritical: true,
    specialEvent: 'ALERTA_CRITICA',
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q10_a',
        label: 'A',
        text: 'Hipótesis no demostrada: el log no prueba autoría física ni intención.',
        isCorrect: true,
        consequence: 'Correcto: mantienes imparcialidad y rigor pericial.',
      },
      {
        id: 'q10_b',
        label: 'B',
        text: 'Hecho comprobado por aparecer user="Daniel" en el CSV.',
        isCorrect: false,
        consequence: 'Error: una sesión abierta no identifica quién operó el teclado.',
      },
      {
        id: 'q10_c',
        label: 'C',
        text: 'Hecho imposible porque la USB fue formateada.',
        isCorrect: false,
        consequence: 'Error: no hubo formateo, sino borrado y re-copia parcial.',
      },
      {
        id: 'q10_d',
        label: 'D',
        text: 'Prueba suficiente para dictar culpabilidad penal.',
        isCorrect: false,
        consequence: 'Error: el perito técnico no emite sentencias legales.',
      },
    ],
  },
  {
    id: 'q11',
    orderIndex: 11,
    scenarioCode: 'SCN-11-LIMITACIONES-CUSTODIA',
    scenarioTitle: 'Limitaciones y cadena de custodia',
    scenarioDescription:
      'El caso tuvo adquisición sin write-blocker, custodia compartida del equipo y un monitor académico en Python.',
    evidenceData: {
      artifact: 'ISO/IEC 27043 · NIST SP 800-86',
      logSnippet: [
        '1. Sin write-blocker físico | 2. Custodia compartida sin acta previa',
        '3. ANDESDRIVE – USB DLP Monitor (simulación académica)',
      ],
    },
    phase: 'INCIDENTE_CRITICO',
    statement: '¿Cómo debes reflejar estas condiciones en el informe final?',
    altContextIfWrong:
      'Atención: tras la falla previa, es indispensable documentar todas las limitaciones.',
    explanation:
      'Debes declarar con transparencia todas las limitaciones y registrar la cadena de custodia desde lo verificable, sin inventar firmas previas.',
    difficulty: 2,
    isCritical: true,
    specialEvent: 'NUEVA_EVIDENCIA',
    unlocksEvidenceCode: 'E-EXPEDIENTE',
    unlocksEvidenceData: {
      code: 'E-EXPEDIENTE',
      title: 'Expediente Consolidado Operación LiDAR',
      source: 'Laboratorio de Análisis Digital · Grupo 6',
      summary: 'Evidencias E-001 a E-004, GP6-01.E01, Autopsy y limitaciones listas para dictamen.',
      technicalDetails: [
        'Normativa: ISO/IEC 27037, 27041, 27042, 27043 y NIST SP 800-86',
        'Integridad: MD5/SHA-1 en imagen + SHA-256 en logs',
      ],
    },
    options: [
      {
        id: 'q11_a',
        label: 'A',
        text: 'Documentarlas como limitaciones y no retrotraer firmas.',
        isCorrect: true,
        consequence: 'Excelente: consolidas el Expediente Operación LiDAR.',
      },
      {
        id: 'q11_b',
        label: 'B',
        text: 'Completar fechas y firmas antiguas de memoria.',
        isCorrect: false,
        consequence: 'Error grave: falsificar cadena de custodia anula la prueba.',
      },
      {
        id: 'q11_c',
        label: 'C',
        text: 'Presentar el monitor Python como un SIEM corporativo.',
        isCorrect: false,
        consequence: 'Error: sobreestimar capacidades rompe el rigor técnico.',
      },
      {
        id: 'q11_d',
        label: 'D',
        text: 'Omitir la falta de write-blocker porque el hash dio OK.',
        isCorrect: false,
        consequence: 'Error: ocultar limitaciones compromete la transparencia.',
      },
    ],
  },
  {
    id: 'q12',
    orderIndex: 12,
    scenarioCode: 'SCN-12-CONCLUSION-FINAL',
    scenarioTitle: 'Dictamen final · Caso GF06-2026-02',
    scenarioDescription:
      'Debes redactar la conclusión técnica final integrando USB_X, la imagen GP6-01.E01, los logs CSV/JSON y Autopsy 4.23.',
    evidenceData: {
      artifact: 'Cierre Operación LiDAR',
      logSnippet: [
        'USB_X (hp v165w) | GP6-01.E01 verificada (MD5/SHA-1)',
        'Logs coherentes: copia 12:43, borrado 12:48, re-copia 12:49',
      ],
    },
    phase: 'INCIDENTE_CRITICO',
    statement: '¿Cuál es la conclusión forense técnicamente sustentable?',
    altContextIfWrong:
      'Última decisión: limita tu conclusión estrictamente a los hechos verificados.',
    explanation:
      'Se acreditan las operaciones técnicas de copia, borrado y re-copia parcial en USB_X con imagen íntegra, dejando constancia de las limitaciones de atribución.',
    difficulty: 3,
    isCritical: true,
    specialEvent: 'ALERTA_CRITICA',
    unlocksEvidenceCode: null,
    unlocksEvidenceData: null,
    options: [
      {
        id: 'q12_a',
        label: 'A',
        text: 'Se verificó copia, borrado y re-copia parcial en USB_X con imagen íntegra y limitaciones documentadas.',
        isCorrect: true,
        consequence: '¡Operación resuelta con rigor forense y precisión técnica!',
      },
      {
        id: 'q12_b',
        label: 'B',
        text: 'Se prueba culpabilidad penal real mediante alerta DLP automática.',
        isCorrect: false,
        consequence: 'Error: caso simulado sin alerta DLP ni atribución concluyente.',
      },
      {
        id: 'q12_c',
        label: 'C',
        text: 'No existe ningún rastro de archivos LiDAR ni conexión USB.',
        isCorrect: false,
        consequence: 'Error: contradice los logs, hashes y la imagen E01.',
      },
      {
        id: 'q12_d',
        label: 'D',
        text: 'FTK Imager y Autopsy no pudieron leer la memoria USB_X.',
        isCorrect: false,
        consequence: 'Error: ambas herramientas procesaron GP6-01.E01 sin fallos.',
      },
    ],
  },
];

export async function seedDatabase(): Promise<void> {
  const store = getDataStore();
  const existingCount = await store.getQuestionCount();
  if (existingCount >= CASE_QUESTIONS.length) {
    // Also refresh question text in Firestore/memory so simplified questions take effect immediately
    await store.upsertQuestions(CASE_QUESTIONS);
    console.log(`[Seed] ${CASE_QUESTIONS.length} preguntas sincronizadas (${store.mode}).`);
    return;
  }

  console.log(`[Seed] Cargando 12 preguntas de Operación LiDAR en ${store.mode}...`);
  await store.upsertQuestions(CASE_QUESTIONS);
  console.log('[Seed] 12 preguntas cargadas correctamente.');
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Error:', err);
      process.exit(1);
    });
}
