# 🎬 Editor de Video Profesional

Una aplicación web completa para editar videos utilizando **FFmpeg** como motor de procesamiento.

## Características

- ✂️ **Recortar video**: Corta segmentos específicos de tu video
- 📐 **Cambiar resolución**: Redimensiona videos a diferentes resoluciones
- 🎵 **Extraer audio**: Convierte video a MP3
- 🔄 **Convertir formato**: Cambia entre MP4, AVI, WEBM, MKV
- 📊 **Información del video**: Visualiza detalles técnicos del archivo

## Requisitos Previos

- Node.js (v14 o superior)
- FFmpeg instalado en el sistema

## Instalación

```bash
# Instalar dependencias
npm install

# Verificar que FFmpeg esté instalado
ffmpeg -version
```

## Uso

### 1. Iniciar el servidor backend

```bash
node server.js
```

El servidor se ejecutará en `http://localhost:3000`

### 2. Abrir la aplicación frontend

Abre el archivo `index.html` en tu navegador o usa un servidor local:

```bash
# Opción 1: Abrir directamente en el navegador
open index.html  # macOS
start index.html  # Windows
xdg-open index.html  # Linux

# Opción 2: Usar un servidor HTTP simple
npx serve .
```

## Endpoints de la API

| Endpoint | Método | Descripción | Parámetros |
|----------|--------|-------------|------------|
| `/upload` | POST | Subir un video | `video` (archivo) |
| `/trim` | POST | Recortar video | `startTime`, `duration` |
| `/resize` | POST | Cambiar resolución | `width`, `height` |
| `/extract-audio` | POST | Extraer audio | `video` (archivo) |
| `/convert` | POST | Convertir formato | `format` |
| `/info` | POST | Obtener información | `video` (archivo) |

## Formatos Soportados

- **Entrada**: MP4, AVI, MOV, MKV, WEBM
- **Salida**: MP4, AVI, WEBM, MKV, MP3 (audio)

## Estructura del Proyecto

```
video-editor/
├── server.js          # Backend (Express + FFmpeg)
├── index.html         # Frontend (HTML + CSS + JS)
├── package.json       # Dependencias de Node.js
├── uploads/           # Videos subidos (auto-generado)
└── outputs/           # Videos procesados (auto-generado)
```

## Ejemplos de Uso

### Recortar un video
1. Sube tu video arrastrándolo o haciendo clic
2. En la herramienta "Recortar Video", especifica:
   - Tiempo de inicio: `0` (desde el beginning)
   - Duración: `30` (30 segundos)
3. Haz clic en "Recortar"
4. Descarga el video resultante

### Convertir formato
1. Sube tu video
2. Selecciona el formato deseado (MP4, AVI, WEBM, MKV)
3. Haz clic en "Convertir"
4. Descarga el video convertido

### Extraer audio
1. Sube tu video
2. Haz clic en "Extraer Audio"
3. Descarga el archivo MP3 resultante

## Notas Técnicas

- El tamaño máximo de archivo es de 500MB
- Los archivos se almacenan temporalmente en las carpetas `uploads/` y `outputs/`
- El procesamiento puede tardar dependiendo del tamaño del video y la operación

## Tecnologías Utilizadas

- **Backend**: Node.js, Express, Multer, Fluent-FFmpeg
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Motor de video**: FFmpeg

## Licencia

MIT
