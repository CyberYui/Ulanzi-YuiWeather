<div align="center">

<img src="../../resources/readme/es/cover.png" width="100%" alt="Yui Weather — el tiempo en cada tecla de Ulanzi Deck, v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-D99A3D?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![Versión](https://img.shields.io/badge/versión-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![Plataforma](https://img.shields.io/badge/plataforma-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-instalación)
[![Idiomas](https://img.shields.io/badge/interfaz-8%20idiomas-E3B063?style=flat-square)](#-ocho-idiomas)

**Español** · [English](en.md) · [简体中文（documentación principal）](../../README.md) · [繁體中文](zh-HK.md) · [Deutsch](de.md) · [Português](pt.md) · [日本語](ja.md) · [한국어](ko.md)

</div>

> **Yui Weather** lleva el tiempo en directo a las teclas de tu Ulanzi Deck: icono, temperatura, estado del cielo y ciudad de un vistazo. Al seleccionar una tecla, el panel muestra sensación térmica, humedad, viento, precipitación, lugar, fuente y hora de actualización. Los datos proceden de **Open-Meteo**, gratis y sin clave API. Una tabla offline integrada cubre 352 ciudades y los ocho idiomas de interfaz de Studio están traducidos.

## 📸 Teclas

<img src="../../resources/readme/es/showcase.png" width="100%" alt="Yui Weather v0.4.0 — presentación en español con seis teclas del tiempo y caché independiente por tecla" />

| Despejado · Madrid | Poco nublado · Barcelona | Chubascos fuertes · Buenos Aires | Nieve ligera · Toronto |
|---|---|---|---|
| ![](../../resources/screenshots/es/sunny.png) | ![](../../resources/screenshots/es/partly.png) | ![](../../resources/screenshots/es/rain.png) | ![](../../resources/screenshots/es/snow.png) |

| Tormenta · New York (noche) | Nublado · London | Poco nublado · Madrid (SIN CONEXIÓN) | SIN DATOS |
|---|---|---|---|
| ![](../../resources/screenshots/es/storm.png) | ![](../../resources/screenshots/es/cloudy.png) | ![](../../resources/screenshots/es/offline.png) | ![](../../resources/screenshots/es/nodata.png) |

Cada tecla es una tarjeta oscura del tiempo de 256×256 píxeles. El fondo cambia según el tiempo y se atenúa de noche para que la tipografía blanca siga siendo legible. Los textos cortos ocupan una línea; los avisos largos, como «Chubascos fuertes», se reparten en dos líneas con un tamaño de letra cómodo en lugar de encogerse hasta volverse ilegibles.

## ✨ Funciones

- **Tecla de dos líneas con tipografía adaptable** — icono, temperatura (°C o °F), estado del cielo y ciudad. Los textos demasiado largos se parten por palabras, no se reducen sin fin.
- **Panel completo del tiempo** — estado actual, temperatura, sensación térmica, máxima y mínima, humedad, viento, precipitación, lugar, fuente y actualización.
- **Índice offline de 352 ciudades** — 269 ciudades de China y 83 internacionales. Búsqueda por nombre chino, pinyin, iniciales o alias inglés incluso sin conexión.
- **Configuración independiente por tecla** — ciudad, intervalo, unidad, mostrar ciudad y fondo se guardan por separado. Cambiar una tecla no afecta a las demás.
- **Caché persistente por tecla** — cada descarga correcta guarda la instantánea de esa tecla en <code>cache.json</code> (v2), sin depender del idioma. Tras reiniciar, cambiar de idioma o despertar del sueño, la tecla dibuja primero su propia instantánea.
- **Red eficiente y recuperación automática** — las teclas de la misma ciudad comparten una petición en curso. Los fallos aplican espera exponencial; HTTP 429 respeta <code>Retry-After</code> (cinco minutos por defecto). La actualización se reanuda sola.
- **Ocho idiomas de interfaz** — 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語 y 한국어. Teclas, frases del tiempo, ajustes y formatos horarios siguen a Studio.
- **Fondos temáticos** — motivos oscuros para despejado, poco nublado, nublado, lluvia, nieve, tormenta y niebla. Elige <code>auto</code>, <code>plain</code> u <code>off</code>.
- **Sin clave API ni informes de uso** — Open-Meteo es gratuito y sin clave; el plugin no envía datos de uso a terceros.

## 🌍 Ocho idiomas

| Idioma de Studio | README | Interfaz, frases del tiempo, hora | Ciudad en la tecla |
|---|---|---|---|
| 简体中文 | [Documentación principal](../../README.md) | 简体中文 | Nombre chino canónico |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | Nombre chino canónico |
| English | [English](en.md) | English | English |
| Deutsch | [Deutsch](de.md) | Deutsch | English international name |
| Español | esta página | Español | English international name |
| Português (europeo) | [Português](pt.md) | Português | English international name |
| 日本語 | [日本語](ja.md) | 日本語 | English international name |
| 한국어 | [한국어](ko.md) | 한국어 | English international name |

Cada idioma tiene portada, imagen de presentación, ocho muestras de teclas y README propios. Las insignias superiores enlazan entre sí y llevan a la documentación principal en chino.

Los nombres de ciudad siguen una regla coherente: las interfaces chinas muestran el nombre chino y los otros seis idiomas, el alias internacional inglés que ya guarda la tabla offline. Las etiquetas, las frases meteorológicas, los formatos horarios y los metadatos de Studio están localizados en los ocho idiomas. Las cifras de las muestras son solo demostrativas, no lecturas en tiempo real.

## 🚀 Instalación

### Ulanzi Community Store

Cuando esta versión esté subida y aprobada, busca **Yui Weather** en Ulanzi Deck Studio. Los textos y materiales de la tienda están en [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md).

### Instalación manual desde GitHub Releases

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows (Git Bash)
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

También puedes descomprimir el zip en la carpeta de plugins de tu sistema y después cerrar por completo Ulanzi Deck Studio y volver a abrirlo:

| Sistema | Carpeta de plugins |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> Requiere **Windows 10+ / macOS 10.11+** y **Ulanzi Deck Studio ≥ 3.4.16**. Cierra Studio antes de reemplazar archivos. El paquete solo incluye archivos de ejecución y no sobrescribe tus <code>settings.json</code> ni <code>cache.json</code>; consérvalos si actualizas manualmente.

## ⚙️ Ajustes

| Ajuste | Opciones | Valor inicial | Notas |
|---|---|---|---|
| Ciudad | Búsqueda por nombre chino, pinyin, iniciales o alias inglés | Beijing (lo hereda una tecla nueva) | Si no hay coincidencia se puede escribir una ciudad propia. Se guarda el nombre canónico; la etiqueta sigue el idioma de interfaz. |
| Intervalo de actualización | 5 / 10 / 15 / 30 / 60 minutos | 15 minutos | Cada tecla lleva su propio temporizador. Los intervalos cortos generan más tráfico. |
| Unidad | °C / °F | °C | Conversión automática, se muestra en grados enteros. |
| Mostrar ciudad | Sí / No | Sí | Al ocultarla, la segunda línea muestra solo el tiempo; el ajuste de líneas sigue activo. |
| Fondo de tecla | Automático / Liso / Desactivado | Automático | Automático elige la ilustración oscura adecuada al tiempo. |

Los cambios se aplican al instante y se escriben en <code>settings.json</code>. No hace falta reiniciar Studio.

### Cómo se aíslan los ajustes y la caché

- <code>settings.json</code> guarda cada tecla bajo <code>uuid___key___actionid</code>. La configuración global antigua se conserva como respaldo <code>legacy</code>, así que actualizar no pierde ciudades. Solo se escribe en disco cuando un valor cambia de verdad.
- <code>cache.json</code> v2 usa <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>. La instantánea es independiente del idioma: cifras, código WMO, zona horaria, marca día/noche y hora de observación. Cada dibujo localiza la frase, la ciudad y la hora.
- Al añadir, reiniciar, volver a seleccionar, cambiar de idioma, reconectar o despertar del sueño, la tecla pinta de inmediato su propia instantánea si existe. La necesidad de pedir datos la decide su propio intervalo. Una respuesta tardía de la ciudad anterior se descarta y no contamina la nueva caché.
- Si falla la descarga, solo se usa la instantánea de esa tecla y el detalle indica modo offline. El reintento con espera creciente es automático; al acertar se borra la marca y se guarda una instantánea nueva. Una tecla nueva sin datos muestra «cargando / sin datos» y nunca toma el tiempo de otra ciudad.
- La instantánea global antigua solo se ofrece a teclas de la ciudad correspondiente. Al eliminar una tecla se limpian temporizador, espera, estado en memoria y caché.

## 🛠️ Desarrollo

~~~bash
npm install
npm run build          # genera índices y fondos y empaqueta dist/app.js
npm test               # batería automática completa
npm run install:studio # instala en Ulanzi Deck Studio conservando tus datos
npm run screenshots    # 8 idiomas × 8 escenas = 64 muestras SVG localizadas
npm run package        # empaqueta solo archivos de ejecución en dist/
~~~

La batería tiene **1.064 comprobaciones**: smoke 113, configuración 40, caché 44, auditoría i18n 679, auditoría del paquete 19 y protocolo 169. Las pruebas de protocolo usan un servidor WebSocket que simula Studio y un Open-Meteo falso: cambio en caliente de los ocho idiomas, caché por tecla, carrera al cambiar de ciudad, corte de red, espera creciente, 429, despertar, reconexión, reinicio del proceso y clear.

Los textos se mantienen en los ocho diccionarios de <code>src/i18n.mjs</code> y las ocho tablas <code>S_*</code> de <code>inspector.js</code>. Los metadatos de Studio son <code>en.json</code>, <code>zh_CN.json</code>, <code>zh_HK.json</code>, <code>de_DE.json</code>, <code>es_ES.json</code>, <code>pt_PT.json</code>, <code>ja_JP.json</code> y <code>ko_KR.json</code>. El árbol de carpetas, la referencia técnica y la tabla de protocolo están en la [documentación principal en chino](../../README.md#-二次开发).

## ❓ Preguntas frecuentes

<details>
<summary><b>Tras cambiar el idioma de Studio, algunas teclas o el panel quedan vacíos</b></summary>

Studio se reinicia para aplicar el idioma. En algunas versiones ese reinicio automático compite con la limpieza del proceso anterior: los workers de plugins recién arrancados —tiempo, moneda y otros— pueden terminar juntos. Un proceso no puede revivir después de ser terminado. Cierra Studio por completo (comprueba la bandeja y que no quede ningún <code>UlanziDeck</code>) y vuelve a abrirlo a mano. Mientras nuestro worker siga vivo, esta versión repinta todas las teclas desde su propia instantánea sin hacer clic. Ya se comunicó a Ulanzi para corregirlo en el controlador.

</details>

<details>
<summary><b>Una tecla muestra «Sin datos» o sigue cargando</b></summary>

Una tecla nueva no tiene instantánea y necesita una descarga correcta de Open-Meteo. Comprueba que Studio arrancó el worker del plugin y que hay red hacia Open-Meteo. El marcador es intencional: nunca se inventa el parte de otra ciudad.

</details>

<details>
<summary><b>El panel dice «Caché sin conexión»</b></summary>

La última descarga falló o está en enfriamiento por HTTP 429, así que la tecla enseña su instantánea anterior propia. El reintento es automático. Las demás teclas conservan su estado.

</details>

<details>
<summary><b>¿Por qué algunos textos ocupan dos líneas y por qué fuera del chino las ciudades van en inglés?</b></summary>

La tecla mide solo 256×256 píxeles. Si un texto no cabe de forma legible en una línea, se reparte por palabras en dos líneas manteniendo un tamaño cómodo. La tabla offline guarda el nombre chino canónico, el pinyin y un alias internacional inglés: las interfaces chinas muestran chino y las otras seis usan de forma coherente el nombre inglés. Etiquetas, frases meteorológicas, formatos horarios y metadatos de Studio están localizados en los ocho idiomas.

</details>

## 📄 Licencia

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
