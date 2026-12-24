# Aprende y Juega 2.14

## Novedades de la versión 2.14: 🗣️ Aura y Haci hablan fluido
- **Texto preparado para la voz** (`voz.js`, función `prepararVoz`): sin emojis, símbolos, citas [1], enlaces, asteriscos
  ni «Fuentes: …»; listas y párrafos se vuelven pausas naturales; lee bien a. C., d. C., p. ej., etc., %, °C, km/h;
  un emoji entre frases deja una coma; los textos largos se cortan al final de una oración (antes se cortaban a la mitad
  de una palabra). Lo usan Haci, Teacher Aura y la voz general de la app.
- **Azure sin silencios**: los textos largos se dicen por partes (oraciones completas) y la siguiente se prepara mientras
  suena la actual; ya no cambia a la voz de Android a mitad de una respuesta. El botón de silencio detiene todo.
- **Android**: elige una voz de mujer instalada en la tablet (las voces de red se cortan con señal floja), la de mejor
  calidad y menor demora; la busca una sola vez por idioma; no vuelve a cambiar el idioma si ya está puesto; tono más
  natural (1,04 en vez de 1,12). Teacher Aura usa la misma voz de Aura que Haci.

# Aprende y Juega 2.13

## Novedades de la versión 2.13
- **🌍 Idiomas con Aura** (sección nueva): inglés, francés, portugués, italiano y alemán. Lección de hoy con palabras
  nuevas y repaso espaciado, pronunciación calificada palabra por palabra (y con 🔷 Azure, nota de 0 a 100), conversaciones
  guiadas sin internet y conversación libre con el cerebro que corrige los errores. Niveles A1 → C1: se gana XP y se sube
  con un examen de 10 preguntas. Se abre también diciéndole a Aura «quiero aprender francés».
- **📖 Léxico de 42.000 palabras** en Saberes de Haci, con 90.000 formas (plurales y conjugaciones), sinónimos, buscador
  mientras se escribe, palabra del día y quiz en tres niveles. Aura responde «¿qué significa…?» sin internet.
  Definiciones del Wikcionario en español (CC BY-SA 4.0), procesadas por reader.dict; se cargan por letra.
- **🏛️ Pensadores y filósofos**: 130 frases con autor, época y explicación, y el juego «¿Quién lo dijo?».
  **Refranes**: de 153 a 228.
- **☁️ Cuentas de Google**: varias cuentas, cada una con su correo; se conecta desde el PC con «Conectar-Drive.cmd»
  (enlace aprendejuega://conectar por USB).
- **⚡ Fluidez**: toques sin espera, animaciones en pausa al desplazar o sin uso, modo liviano automático si la tablet va
  lenta (mide los cuadros por segundo) y el WebView prepara la pantalla antes de desplazar en tablets con memoria.
- Prueba: `node herramientas/pruebas/prueba-2.13.js`.

# Aprende y Juega 2.12

## Novedades de la versión 2.12: 🔄 agente de actualizaciones
- La app revisa sola en GitHub si hay una versión nueva (al abrir y cada 6 horas). Si la hay, muestra las novedades y con
  «⬇️ Actualizar ahora» la descarga y abre el instalador de Android: se toca «Instalar» y listo, sin perder el progreso.
- La primera vez Android pide «Permitir de esta fuente» (una sola vez).
- También se puede decir a Aura «actualiza la app», o ir a ⚙️ Ajustes de papá → 🔄 Actualizaciones → Buscar ahora.
- Solo acepta APK del repositorio penarandam273/aprende-y-juega. Prueba: `node herramientas/pruebas/prueba-actualizador.js`.

# Aprende y Juega 2.11

## Novedades de la versión 2.11
- **🎬 Estudio de YouTube** (sección nueva): ideas de videos por categoría, guion con gancho/partes/cierre y tiempos,
  título (menos de 60 letras), descripción con capítulos y hashtags, etiquetas, **miniatura** 1280×720 o vertical para
  Shorts, **teleprompter** con velocidad y espejo, plan de videos por estado y fecha, y «Canal seguro» (lista antes de
  publicar y cómo crear el canal con papá). Sin internet usa plantillas; con un cerebro Aura escribe todo.
  🎙️ Narración del guion con voz de Azure (mp3) y ☁️ guion a Google Docs / miniatura al Drive («Canal de YouTube»).
  La app no publica nada en YouTube.
- **🧠 Cerebro común** (`CEREBRO.texto`): Azure → Groq → Gemini. «Aura crea tu juego», «Explícame», «Arregla el error» y
  «Aura programador» ya no dependen solo de Gemini.
- **☁️ Juegos al Drive**: botón en el editor de juegos (carpeta «Mis juegos»).
- **🗜️ Conocimiento comprimido en el Drive de Jana** (Respaldo): todo lo aprendido, audios, libros y dibujos van con gzip
  a «Conocimiento de Aura (comprimido)» en dos copias que se turnan (A y B): el Drive no crece. Copia automática semanal
  y «Traer del Drive». Requiere el script de Google versión 3 (`google/tareas-jana/Codigo.gs`).
- Prueba: `node herramientas/pruebas/prueba-2.10.js`.

# Aprende y Juega 2.10

## Novedades de la versión 2.10: 🧠 cerebro de Azure (opcional, mientras dure la cuenta del SENA)
- Aura puede pensar con un modelo de **Azure OpenAI / Azure AI Foundry** (por ejemplo gpt-4o-mini). Orden de los
  motores: Azure → Groq → Gemini → lo que sabe la tablet. El agente con herramientas también funciona con Azure.
- **Nada depende de Azure:** cada respuesta del cerebro queda aprendida para siempre en la tablet (IndexedDB
  `aj_mente`, hasta 3000) y se usa sin internet. «📚 Aprender temas para sin internet» le pide a Azure una explicación,
  un ejemplo y preguntas de práctica de cada tema de las materias.
- Si Azure responde que la clave no sirve (caducó), deja de llamarlo 24 horas y lo avisa; sigue con los otros motores.
- Lo aprendido viaja en el respaldo de Claro drive; la clave no.
- Se conecta en ⚙️ Ajustes de papá → 🔷 Azure → 🧠 Cerebro: punto de conexión, nombre de la implementación y clave.
- Prueba: `node herramientas/pruebas/prueba-cerebro.js` (Azure simulado).

# Aprende y Juega 2.9

## Novedades de la versión 2.9: 🔷 Azure opcional (nada depende de Azure)
- Con la cuenta de estudiante de Azure (recurso **Voz / Speech**, plan **Gratis F0**), Aura habla con **voz natural**
  (Salomé, español de Colombia; Jenny, inglés) y la práctica de pronunciación tiene **🎯 Calificar (Azure)**: nota de
  0 a 100 con precisión, fluidez y cada palabra.
- Cada audio de Azure se guarda en la tablet («📥 Guardar voces para sin internet» guarda de una vez las frases de
  Aura y unas 300 palabras de inglés). Los audios viajan en el respaldo de Claro drive.
- Si Azure caduca o se cancela (responde que la clave no sirve), la app deja de llamarlo por 24 horas, lo avisa en
  ⚙️ Ajustes → 🔷 Azure, y sigue con los audios guardados y la voz de Android. La pronunciación vuelve a la de Android.
- Se conecta en ⚙️ Ajustes de papá (con PIN) → 🔷 Azure: región y Clave 1. La clave no viaja en los respaldos.
- La llamada a Azure la hace Android (`azurePedir` en MainActivity.java), no el WebView. Prueba: `node herramientas/pruebas/prueba-azure.js`.

# Aprende y Juega 2.8

## Novedades de la versión 2.8
- 💬 **Aura ya no se queda callada**: responde al instante con lo que sabe en la tablet y, si hay internet,
  después amplía la respuesta con Groq o Gemini. Si internet está lento o la IA no contesta, ya no espera casi un
  minuto: deja de intentar durante 2 minutos y sigue respondiendo con su biblioteca.
- 📚 **Biblioteca de conocimiento**: de 127 a 422 fichas en 23 materias, sin internet (conocimiento-1.js a 4.js).
  Materias nuevas: 🌎 Medio ambiente, 🕹️ Programación y videojuegos y 🧠 Técnicas de estudio. Inglés con
  gramática completa (to be, modales, condicionales, voz pasiva, phrasal verbs…).
- 🗣️ **Charla sin internet** en español e inglés («What is your name?», «How are you?», «¿qué puedes hacer?»).
- 🦋 **Aura reconoce a Jana**: «soy Jana» cambia a su perfil y le cuenta sus tareas y entregas cercanas; al abrir
  la burbuja la saluda con su información.
- 🎮 **4 juegos nuevos**: Quiz de materias, Completa la frase (inglés), Verbos irregulares y ¿Verdadero o falso?
- ☁️ **Respaldo en Claro drive**: guarda una copia de todo (sin las claves) con «Compartir» → Claro drive o con
  «Guardar como…», y la carga en otra tablet. «Compartir» ahora también funciona en Android 9.
- 🕹️ Aura abre «Programa y crea juegos» cuando le dicen «enséñame a programar».


## Novedades de la versión 2.7
- **🔮 Owl ahora es Aura**: la profesora de la app tiene avatar de aura animado (ojos que parpadean y boca que se
  mueve al hablar) y voz femenina cálida en toda la app: Inglés con Teacher Aura, Aura Inteligente, Pregúntale a Aura…
- **🧠 Saberes de Haci** (sin internet): 436 palabras del léxico con significado y ejemplo, 153 refranes, línea de
  tiempo de 157 hechos de historia (mundo, América y Colombia), 159 datos curiosos, 63 acertijos, gimnasio mental
  (memoria, cálculo contra reloj y series lógicas) y 12 guías con 120 fichas: Word, Excel, PowerPoint, Gmail, Google,
  Drive, Documentos/Hojas/Presentaciones, Android Studio, Facebook, YouTube y YouTube Kids, arte e historia general.
- **🛡️ Seguridad para niñas y niños**: bloquea pedidos y respuestas con contenido sexual, porno o de adultos (también
  con trucos como «p0rn» o letras separadas) en Haci, Aura, Gemini, Groq y las búsquedas de bibliotecas, y no abre
  páginas de adultos. Papá ve en 🛡️ (con PIN) cuántos bloqueos hubo por día, sin guardar el texto.
- **🗣️ Hablar con Haci**: conversación por voz sin tocar la pantalla; si Jana pide ayuda con una tarea, Haci la guía
  paso a paso con preguntas, sin hacérsela.
- **⚡ Groq (opcional)**: con una clave gratis de Groq, Haci responde mucho más rápido (si falla, usa Gemini y, sin
  internet, lo guardado). Respuestas repetidas al instante y saludos sin esperar.
- **☁️ Bibliotecas comprimidas en el Drive de Jana**: lo que Haci descarga se guarda comprimido en Drive, se puede traer
  a otro equipo y Haci busca dentro de esas bibliotecas al responder.
- **✨ Haci**, una burbuja con avatar de aura que está en todas las pantallas (se puede mover; papá la apaga con su PIN):
  - Ayuda en cualquier pantalla, abre secciones por ti («abre ajedrez», «quiero hacer la tarea») y, si algo falla, avisa y
    ofrece volver al inicio o recargar.
  - **Razona ante tareas complejas**: busca primero en varias bibliotecas a la vez (fichas de materias, Saberes de Haci,
    lo guardado en la tablet, calculadora, diccionario de inglés, Wikipedia, REST Countries y Open Library), luego razona
    paso a paso con Gemini citando las fuentes. Cada consulta tiene tiempo límite y respuesta de respaldo: no se cuelga.
  - **Aprende sola con la estudiante**: recuerda temas, aciertos, errores y palabras de inglés; arma el plan del día y,
    con Gemini, resume cómo aprende para adaptarse. Solo guarda cómo aprende, nunca datos personales. Se guarda en Drive.
  - **Profesora de inglés**: palabras del día con repaso espaciado (niveles A0 a B2), escucha y elige, pronunciación con
    el micrófono, conversación en inglés con correcciones y trivia en inglés.
  - **Bibliotecas gratuitas** para usar sin internet: Wikipedia, libros clásicos del Proyecto Gutenberg (lector con voz),
    diccionario de inglés en línea y Open Trivia DB.
  - Voz femenina cálida (si el teléfono la tiene) para Haci.
- **📝 Documento nuevo** en Tareas con Owl: procesador de texto con negrita, títulos, listas y tablas; Owl corrige,
  mejora la redacción, da ideas y revisa citas; se guarda solo y se exporta a Word, PDF o PowerPoint.
- Nube «Tareas de Jana»: Haci guarda su memoria en Drive y activa recordatorios de tareas por correo.


## Novedades de la versión 2.6
- **📚 Tareas con Owl** (en el inicio): el ayudante de tareas de Jana y de cada perfil.
  - 🦉 **Owl la reconoce**: la saluda por su nombre, sabe si está en bachillerato (grado) o en la universidad
    (semestre y carrera), le recuerda las tareas que vencen hoy o mañana y lleva su racha de días estudiando.
  - 🗓️ **Mis tareas**: agenda por materia con fecha de entrega y estado (pendiente, haciéndola, lista).
  - 🦉 **Ayúdame con una tarea** (escribiendo o con foto): «explícame paso a paso», «dame pistas», «revisa mi
    respuesta» y «hazme un quiz», con conversación para seguir preguntando.
  - 📘 **20 materias** de bachillerato y universidad con 127 fichas que funcionan sin internet (matemáticas, cálculo,
    estadística, lengua y literatura, inglés, biología, química, física, historia, geografía, Constitución, filosofía,
    ética, religión, economía, tecnología, artística, educación física, investigación con APA/ICONTEC y contabilidad),
    repaso con tarjetas, quiz y sopa de letras por materia.
  - 🔎 **Investigar** en 27 bibliotecas y buscadores gratuitos (Wikipedia, Khan Academy, Colombia Aprende,
    Banrepcultural, Biblioteca Nacional, Cervantes Virtual, Gutenberg, RAE, Fundéu, Google Académico, SciELO,
    Redalyc, Dialnet, CORE, GeoGebra, Desmos, WolframAlpha, PhET, DANE, Banco de la República, Constitución…).
  - ✍️ **Taller de escritura**: resúmenes (también sin internet), mapas conceptuales y cuadros sinópticos, ensayos
    (guía, esquema o borrador, con APA o ICONTEC), redacción y corrección, cuentos y poemas, oratoria con práctica
    cronometrada, presentaciones con notas del presentador, guiones de video, contenido educativo para redes con
    reglas de seguridad y sopas de letras para jugar o imprimir con solucionario.
  - ✝️ **Fe católica**: 21 temas con 86 pasajes (cita e idea explicada), enlaces a la Biblia y al Catecismo del
    Vaticano y al Evangelio del día, Owl explica pasajes y ayuda con reflexiones, oraciones y lectio divina.
  - 📤 **Exportar** a Word (.docx), PDF, PowerPoint (.pptx), texto, página web, Markdown y RTF, en formato normal,
    APA 7 o ICONTEC, con portada opcional; guardar en Descargas, compartir por WhatsApp o correo, o imprimir.
  - ☁️ **Google de Jana** (Apps Script en `google/tareas-jana`): guarda los trabajos como Documentos de Google en
    su Drive por materia, sincroniza las tareas entre celulares y envía a papá un resumen de tareas.
  - El «💬 Pregúntale» de Owl sin internet ahora también responde con las fichas de las materias.


## Novedades de la versión 2.5
- **💻 Programa y crea juegos** (en el inicio): Teacher Owl ahora enseña a programar y a crear videojuegos.
  - 📘 **Aprende a programar**: ruta de 5 niveles y 30 lecciones (pensar como programador; bloques: eventos, bucles,
    condicionales, variables y funciones; JavaScript para juegos: lienzo, movimiento, controles, colisiones, gravedad,
    azar, listas, bucle del juego, sonido y récord; diseño de juegos; lenguajes, motores y cómo publicar). Cada lección
    tiene explicación para niños y para grandes, código de ejemplo, voz, práctica con estrellas y un reto.
  - 🕹️ **Taller de juegos**: 6 juegos para jugar y cambiar (Atrapa la fruta, Saltarín, Esquiva los meteoritos, Pong
    contra Owl, Laberinto y Toca los topos). Se cambian con perillas (velocidad, gravedad, personajes, colores) o
    editando el código; se guardan en «Mis juegos» y se exportan como archivo .html que abre en cualquier navegador.
  - ✨ **Owl crea tu juego** (con la clave de Gemini): describes la idea y Owl lo programa. En cualquier juego Owl
    lo explica, arregla los errores y le hace los cambios que le pidas («que haya monedas doradas»). Los juegos
    corren en un espacio aislado del resto de la app; para los niños, Owl propone juegos amables, sin violencia.
  - 💬 **Owl programador**: responde sin internet (bucles, variables, cómo hacer que algo salte, vidas, puntos,
    enemigos, niveles, Scratch, Roblox, Godot, Unity, Python…) y con Gemini responde cualquier otra pregunta.
    El «💬 Pregúntale» de Owl sin internet también sabe de programación.
  - 📖 Diccionario del programador (61 palabras) y 🚀 herramientas para seguir aprendiendo (Scratch, Code.org,
    MakeCode Arcade, GDevelop, Roblox Studio, Godot, Unity, Pygame, freeCodeCamp).

## Novedades de la versión 2.4
- **📚 Biblioteca de inglés (funciona sin internet)**, en el inicio, en Inglés y en Owl Inteligente:
  - 📖 Gramática: 18 lecciones (to be, was/were, presente simple y continuo, pasado, futuro, can, there is,
    pronombres, artículos, plurales, preguntas, preposiciones, comparativos, presente perfecto, adjetivos,
    imperativo, have) con tabla, ejemplos con voz y práctica.
  - 🔀 94 verbos irregulares con buscador, voz y juego de práctica.
  - 🔎 Diccionario inglés ⇄ español de 8.000 palabras con pronunciación (IPA) y 10.000 frases de ejemplo para niños.
  - 💬 Frases útiles por tema y 🎲 palabra al azar.
- **Teacher Owl responde con la biblioteca**: «¿cómo se dice mariposa?», «¿qué significa butterfly?», «pasado de eat»,
  «explícame el verbo to be», «went», «tengo hambre»… Entiende plurales, pasados y verbos conjugados.
- Corregido el **error 400** de Owl Inteligente: si Gemini rechaza la pregunta («invalid argument»), Owl la vuelve a
  pedir de forma cada vez más sencilla hasta que Gemini la acepte, y recuerda la forma que funcionó. Si ninguna sirve,
  avisa que el problema es la clave. «🧪 Probar Owl» en ⚙️ Ajustes deja escrito el resultado, y al pegar la clave
  se toma solo la parte «AIza…» aunque venga con texto alrededor.
- Datos libres: Wiktionary (CC BY-SA), FreeDict (GPL), Tatoeba (CC BY 2.0 FR), ipa-dict (MIT), FrequencyWords (MIT).

## Novedades de la versión 2.3
- **♟️ Ajedrez**: contra la computadora (🐣 fácil, 🦉 medio, 🦅 difícil) o entre dos personas en el mismo teléfono.
  Reglas completas (enroque, captura al paso, coronación, jaque mate, ahogado y tablas), jugadas marcadas en el
  tablero, 💡 pistas, deshacer, girar el tablero, la partida se guarda sola y lecciones de cómo se mueve cada pieza.
- **Owl ya no se queda pensando**: tiene límite de tiempo y reintenta solo; si el modelo de Gemini no acepta responder
  rápido, se adapta; si un modelo falla prueba otro; la respuesta se ve mientras Owl la escribe, y si algo falla el
  mensaje queda en el chat con el botón «🔄 Reintentar».
- «💬 Pregúntale» (Owl sin internet): si no entiende una pregunta y Owl Inteligente está activo, él la responde.

## Novedades de la versión 2.2
- **Perfiles** (👤 arriba): cada hija y papá tienen su perfil con edad y nivel (niño/a o adulto). Owl se adapta a cada uno.
- **Ajustes de papá con PIN** (👤 → ⚙️): perfiles, clave gratis de Gemini y PIN.
- **🦉 Owl Inteligente** (necesita internet y la clave de Gemini):
  - Pregúntale lo que quieras («¿cómo funciona el verbo to be?») y te lo explica con ejemplos y voz.
  - Traduce textos desde una foto (libros, tareas, letreros) y explica las palabras nuevas.
  - Crea oraciones con la palabra y el tiempo que elijas, y luego las practicas armándolas.
  - Arma un plan de estudios semanal para cada perfil, con botones para ir a cada actividad.
  - Crea mundos de aventura con 5 lugares: lección, palabras y reto en cada uno.
- **✍️ Escribir mejor**: corrector ortográfico (también desde foto), creador de ensayos (las niñas reciben guía y
  Owl revisa lo que escriben; el adulto puede pedir el ensayo completo), parafraseo y diccionario con la explicación
  de Owl y enlace a la definición oficial de la Real Academia Española.
- **🖌️ Estudio de ilustración**: capas, pinceles (lápiz, pluma, pincel, acuarela, aerógrafo, marcador), presión del
  lápiz óptico, zoom con dos dedos, espejo, cuentagotas, relleno, deshacer/rehacer, guardar en la galería y seguir el
  proyecto después.
- Las fotos se pueden elegir de la galería o tomar con la cámara.
- **Voz arreglada**: Owl ya no se entrecorta (dice todas las frases seguidas, en español e inglés) y espera a
  que el micrófono se suelte antes de responder. El botón dice «⏳ Espera…» y cambia a «🗣️ ¡Habla ahora!» (con una
  vibración) justo cuando el micrófono está listo; además tolera pausas y reintenta si el micrófono estaba ocupado.
- Owl para niños usa reglas de seguridad: no pide datos personales y desvía temas no aptos hacia papá o mamá.

## Novedades de la versión 2.1
- **Teacher Owl habla en español**: lee en voz alta sus explicaciones y correcciones en español, y dice las palabras
  en inglés con voz inglesa. Se puede apagar con el botón «🔊 Búho habla» en la pantalla de Inglés.
- **Conversa con Owl** 🗣️ (nueva actividad en cada tema): el búho pregunta en voz alta en español
  («¿Cómo se dice tres en inglés?») y el niño responde hablando en inglés.
- **Pregúntale por voz**: en el chat hay un micrófono para preguntarle en español («¿cómo se dice perro?»).

App educativa para niños de 6 a 12 años. Casi todo funciona sin internet.

## Novedades de la versión 2.0
- **Inglés con Teacher Owl 🦉**: 18 temas (abecedario, saludos, colores, números, animales, familia, cuerpo, comida,
  ropa, escuela, casa, días y meses, clima, acciones, sentimientos, opuestos, lugares y transporte).
  Son 232 palabras y 55 frases, con 6 actividades: Aprende, Escucha y elige, Escribe, Habla, Arma la frase y Examen con medalla.
- **Teacher Owl**, un tutor que corrige sin internet:
  - Revisa lo que el niño escribe letra por letra y le explica el error en español (letra que falta, que sobra,
    letras al revés, doble letra, «th», «ee», «oo», «gh», «ph», «e» muda…).
  - Escucha lo que el niño dice con el micrófono, le dice qué entendió y le da consejos de pronunciación
    («th», la «v», la «h», no decir «es-» antes de la s). El reconocimiento de voz usa el de Google del teléfono.
  - Recuerda qué palabras le cuestan y arma un **Repaso del día** (repaso espaciado).
  - Responde preguntas: «¿cómo se dice perro?», «¿qué significa yellow?», «deletrea elephant», «dime una frase».
  - Muestra el progreso, el nivel y las medallas.
- **8 juegos nuevos** (16 en total): ¿Qué hora es?, Cuenta el dinero (pesos colombianos), Fracciones con pizza,
  Completa el patrón, Mayor o menor, Toca en orden, Encuentra el diferente y Serpiente ABC.
- La app ahora se firma siempre con la misma llave (`app/aprendejuega.keystore`). Desde esta versión, las
  actualizaciones se instalan encima sin borrar estrellas ni progreso.

## Dónde está cada cosa
- Todo el contenido está en `app/src/main/assets/`:
  - `ingles-datos.js`: temas, palabras y frases de inglés (para agregar más, copia una línea y cámbiala).
  - `ingles.js`: Teacher Owl y las actividades de inglés.
  - `juegos3.js` y `juegos4.js`: los juegos nuevos.
  - `conocimiento-1.js` a `conocimiento-4.js`: la biblioteca de Aura por materia (copia una línea para agregar una ficha).
  - `respaldo.js`: respaldo en Claro drive.
  - Prueba: `node herramientas/pruebas/prueba-2.8.js`.
  - `data.js`, `songs.js`, `app.js`, `juegos2.js`, `karaoke.js`: el resto de la app.
- `MainActivity.java` agrega lo que el WebView no trae: guardar archivos, leer en voz alta en español e inglés,
  y el reconocimiento de voz.
- Los dibujos se guardan en Galería › Pictures/AprendeYJuega y los audios en Música › AprendeYJuega.
- El APK se compila solo en GitHub Actions al subir `AprendeJuega.zip`.
