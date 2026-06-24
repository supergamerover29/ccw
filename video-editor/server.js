const express = require('express');
const multer = require('multer');
const cors = require('cors');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/outputs', express.static(path.join(__dirname, 'outputs')));

// Configurar almacenamiento de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|mkv|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('Solo se permiten archivos de video'));
  }
});

// Crear directorio de outputs si no existe
const outputsDir = path.join(__dirname, 'outputs');
if (!fs.existsSync(outputsDir)) {
  fs.mkdirSync(outputsDir, { recursive: true });
}

// Endpoint para subir video
app.post('/upload', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }
  
  res.json({
    message: 'Video subido exitosamente',
    fileId: req.file.filename,
    filePath: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname
  });
});

// Endpoint para recortar video (trim)
app.post('/trim', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }

  const { startTime, duration } = req.body;
  const inputFile = req.file.path;
  const outputFile = path.join(outputsDir, `trimmed-${Date.now()}-${req.file.filename}`);

  if (!startTime || !duration) {
    return res.status(400).json({ error: 'Se requieren startTime y duration' });
  }

  ffmpeg(inputFile)
    .setStartTime(startTime)
    .setDuration(duration)
    .save(outputFile)
    .on('end', () => {
      res.json({
        message: 'Video recortado exitosamente',
        outputPath: `/outputs/${path.basename(outputFile)}`
      });
    })
    .on('error', (err) => {
      res.status(500).json({ error: `Error al recortar: ${err.message}` });
    });
});

// Endpoint para cambiar resolución
app.post('/resize', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }

  const { width, height } = req.body;
  const inputFile = req.file.path;
  const outputFile = path.join(outputsDir, `resized-${Date.now()}-${req.file.filename}`);

  if (!width && !height) {
    return res.status(400).json({ error: 'Se requiere width o height' });
  }

  let filter = '';
  if (width && height) {
    filter = `scale=${width}:${height}`;
  } else if (width) {
    filter = `scale=${width}:-1`;
  } else {
    filter = `scale=-1:${height}`;
  }

  ffmpeg(inputFile)
    .videoFilters(filter)
    .save(outputFile)
    .on('end', () => {
      res.json({
        message: 'Video redimensionado exitosamente',
        outputPath: `/outputs/${path.basename(outputFile)}`
      });
    })
    .on('error', (err) => {
      res.status(500).json({ error: `Error al redimensionar: ${err.message}` });
    });
});

// Endpoint para extraer audio
app.post('/extract-audio', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }

  const inputFile = req.file.path;
  const outputFile = path.join(outputsDir, `audio-${Date.now()}-${path.basename(req.file.filename, path.extname(req.file.filename))}.mp3`);

  ffmpeg(inputFile)
    .noVideo()
    .audioCodec('libmp3lame')
    .save(outputFile)
    .on('end', () => {
      res.json({
        message: 'Audio extraído exitosamente',
        outputPath: `/outputs/${path.basename(outputFile)}`
      });
    })
    .on('error', (err) => {
      res.status(500).json({ error: `Error al extraer audio: ${err.message}` });
    });
});

// Endpoint para convertir formato
app.post('/convert', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }

  const { format } = req.body; // mp4, avi, webm, etc.
  const inputFile = req.file.path;
  const outputFormat = format || 'mp4';
  const outputFile = path.join(outputsDir, `converted-${Date.now()}.${outputFormat}`);

  ffmpeg(inputFile)
    .toFormat(outputFormat)
    .save(outputFile)
    .on('end', () => {
      res.json({
        message: `Video convertido a ${outputFormat} exitosamente`,
        outputPath: `/outputs/${path.basename(outputFile)}`
      });
    })
    .on('error', (err) => {
      res.status(500).json({ error: `Error al convertir: ${err.message}` });
    });
});

// Endpoint para obtener información del video
app.post('/info', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ningún archivo' });
  }

  ffmpeg.ffprobe(req.file.path, (err, metadata) => {
    if (err) {
      return res.status(500).json({ error: `Error al obtener información: ${err.message}` });
    }
    
    res.json({
      duration: metadata.format.duration,
      size: metadata.format.size,
      bitrate: metadata.format.bit_rate,
      streams: metadata.streams.map(s => ({
        codec_type: s.codec_type,
        codec_name: s.codec_name,
        width: s.width,
        height: s.height,
        fps: s.r_frame_rate
      }))
    });
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🎬 Servidor de edición de video corriendo en http://localhost:${PORT}`);
  console.log('Endpoints disponibles:');
  console.log('  POST /upload - Subir video');
  console.log('  POST /trim - Recortar video (startTime, duration)');
  console.log('  POST /resize - Cambiar resolución (width, height)');
  console.log('  POST /extract-audio - Extraer audio');
  console.log('  POST /convert - Convertir formato (format)');
  console.log('  POST /info - Obtener información del video');
});
