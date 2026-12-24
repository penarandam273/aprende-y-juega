// Aprende y Juega · Biblioteca de conocimiento de Aura (parte 4): tecnología, programación y videojuegos,
// investigación, administración y técnicas de estudio. Funciona sin internet.
'use strict';

CONOCIMIENTO_AGREGAR('tecno', [
  ['Partes del computador', 'CPU o procesador (el cerebro que hace los cálculos), memoria RAM (guarda lo que estás usando; se borra al apagar), almacenamiento (disco duro o SSD, guarda tus archivos), tarjeta madre (conecta todo) y periféricos de entrada (teclado, ratón) y salida (pantalla, impresora).'],
  ['Sistema operativo', 'Programa principal que administra el equipo y deja usar las aplicaciones: Windows, macOS y Linux en computadores; Android e iOS en celulares y tablets.'],
  ['Internet y la web', 'Internet es la red mundial de computadores conectados. La web es una parte: páginas que se ven con un navegador (Chrome, Firefox). Una URL es la dirección de una página; HTTPS indica que la conexión es segura.'],
  ['Unidades de información', '1 byte = 8 bits. 1 kilobyte (KB) ≈ 1000 bytes, 1 megabyte (MB) ≈ 1000 KB, 1 gigabyte (GB) ≈ 1000 MB, 1 terabyte (TB) ≈ 1000 GB. Una foto ocupa unos 3 MB y una película, unos 2 GB.'],
  ['Sistema binario', 'Los computadores usan solo 0 y 1. Cada posición vale el doble que la anterior (1, 2, 4, 8, 16…). 1011 en binario = 8 + 0 + 2 + 1 = 11 en decimal.'],
  ['Seguridad en internet', 'Usa contraseñas largas y distintas, no compartas datos personales ni fotos con desconocidos, desconfía de mensajes que piden claves o premios, no abras enlaces sospechosos y cuéntale a un adulto si algo te incomoda.'],
  ['Hojas de cálculo', 'Las fórmulas empiezan con =. =SUMA(A1:A10) suma, =PROMEDIO() saca el promedio, =MAX() y =MIN() el mayor y el menor, =SI(A1>=3; "Aprobó"; "Reprobó") decide. Las referencias A1 cambian al copiar; $A$1 queda fija.'],
  ['Procesador de textos', 'Para trabajos: títulos con estilos (Título 1, Título 2) para hacer la tabla de contenido automática, interlineado y márgenes según la norma, numeración de páginas, citas y bibliografía con la herramienta de referencias.'],
  ['Robótica', 'Un robot tiene sensores (sienten: luz, distancia, temperatura), un controlador (piensa: placa como Arduino o micro:bit) y actuadores (actúan: motores, luces, sonidos). Se programa para que responda a lo que siente.'],
  ['La nube', 'Guardar archivos en servidores por internet (Google Drive, OneDrive, Claro drive) para verlos desde cualquier equipo y no perderlos si se daña el celular. Conviene tener copia de lo importante en dos lugares.']
]);

CONOCIMIENTO_AGREGAR('progra', [
  ['¿Qué es programar?', 'Dar instrucciones exactas a un computador, en orden, para que resuelva algo. Un programa es un algoritmo escrito en un lenguaje que el computador entiende, como Scratch, Python o JavaScript.'],
  ['Variables', 'Cajitas con nombre que guardan un dato que puede cambiar. En Python: puntos = 0, luego puntos = puntos + 10. Tipos de datos: números (5, 3.14), texto o cadenas ("Hola"), booleanos (True/False) y listas ([1, 2, 3]).'],
  ['Condicionales', 'Deciden qué hacer según una condición. Python: if edad >= 18: print("Adulto") else: print("Menor"). Comparadores: == (igual), != (distinto), <, >, <=, >=. Se combinan con and, or y not.'],
  ['Bucles', 'Repiten instrucciones. for i in range(5): print(i) repite 5 veces (0 a 4). while vidas > 0: … repite mientras se cumpla la condición. En Scratch: bloques «repetir 10» y «por siempre».'],
  ['Funciones', 'Bloques de código con nombre que se pueden reutilizar. Python: def saludar(nombre): return "Hola, " + nombre. Luego saludar("Jana") devuelve "Hola, Jana". Evitan repetir código y lo hacen más ordenado.'],
  ['Listas y arreglos', 'Guardan varios datos en orden. frutas = ["mango", "uva", "pera"]; frutas[0] es "mango" (se cuenta desde 0). frutas.append("piña") agrega; len(frutas) dice cuántas hay; for f in frutas: recorre todas.'],
  ['Scratch', 'Lenguaje por bloques del MIT, ideal para empezar. Objetos (sprites) con disfraces y sonidos; bloques de eventos (al hacer clic en la bandera), movimiento, apariencia, control (si, repetir), sensores (¿tocando el borde?) y variables.'],
  ['Python para empezar', 'print("Hola mundo") muestra texto. nombre = input("¿Cómo te llamas? ") pide un dato. int() convierte texto a número. La sangría (espacios al inicio) indica qué está dentro de un if o un for. Se puede practicar gratis en línea.'],
  ['JavaScript y páginas web', 'HTML pone el contenido (<h1>, <p>, <button>), CSS lo decora (colores, tamaños) y JavaScript le da vida (que el botón haga algo). Ejemplo: boton.onclick = () => alert("¡Hola!");'],
  ['Depurar errores', 'Depurar es encontrar y arreglar errores (bugs). Lee el mensaje de error y la línea que indica, revisa paréntesis, comillas y dos puntos, imprime valores para ver qué pasa (print), y prueba con casos pequeños. Equivocarse es parte de programar.'],
  ['Cómo se hace un videojuego', '1) Idea: ¿de qué trata y cuál es el objetivo? 2) Personaje y escenario. 3) Controles (teclas o toques). 4) Reglas: puntos, vidas, cuándo se gana y se pierde. 5) Programar paso a paso y probar. 6) Pedir a otros que lo jueguen y mejorarlo.'],
  ['El bucle de un juego', 'Todo juego repite muchas veces por segundo: leer controles → mover personajes → revisar choques (colisiones) → actualizar puntos y vidas → dibujar la pantalla. En Scratch es un «por siempre» con todo eso adentro.'],
  ['Colisiones y coordenadas', 'La pantalla es un plano con x (horizontal) y y (vertical). Mover a la derecha es sumar a x. Dos objetos chocan si sus rectángulos se cruzan. En Scratch: «¿tocando a Objeto2?»; en código se comparan las posiciones.'],
  ['Pensamiento computacional', 'Descomponer (dividir el problema en partes), reconocer patrones (lo que se repite), abstraer (quedarse con lo importante) y diseñar el algoritmo (los pasos). Sirve para programar y para cualquier problema.'],
  ['Herramientas gratis para aprender', 'Scratch (scratch.mit.edu), Code.org (cursos y juegos), MakeCode (micro:bit y Minecraft), Python en línea (replit, Google Colab), Khan Academy (programación con dibujos) y Godot (motor de videojuegos gratuito).']
], {n: 'Programación y videojuegos', e: '🕹️', c: '#E3F2FF', libs: ['khan', 'youtube', 'wiki'], sopa: ['VARIABLE', 'BUCLE', 'FUNCION', 'CODIGO', 'SCRATCH', 'PYTHON', 'JUEGO', 'SPRITE', 'BUG', 'LISTA']});

CONOCIMIENTO_AGREGAR('invest', [
  ['Planteamiento del problema', 'Describe la situación que se quiere estudiar, con datos de dónde, cuándo y a quiénes afecta, y termina en una pregunta de investigación clara, por ejemplo: ¿Cómo influye el uso del celular en el sueño de los estudiantes de grado 10?'],
  ['Justificación', 'Explica por qué vale la pena la investigación: a quién beneficia, qué aporta y por qué ahora. Responde ¿para qué sirve este estudio?'],
  ['Marco teórico', 'Reúne las teorías, conceptos y estudios anteriores sobre el tema, citando las fuentes. Sirve para entender el problema y comparar después los resultados.'],
  ['Hipótesis y variables', 'La hipótesis es una respuesta tentativa que se comprueba. Variable independiente: la que se cambia o es causa (horas de celular). Dependiente: la que se mide o es efecto (horas de sueño).'],
  ['Instrumentos de recolección', 'Encuesta (preguntas cerradas a muchas personas), entrevista (preguntas abiertas a pocas), observación (registrar lo que pasa) y revisión documental. Antes de aplicarlos, se prueban con pocas personas.'],
  ['Análisis de resultados', 'Organiza los datos en tablas y gráficos, describe lo que muestran (porcentajes, promedios, tendencias), compáralos con el marco teórico y responde la pregunta. Las conclusiones dicen qué se aprendió y las recomendaciones, qué hacer.'],
  ['Referencias APA 7: ejemplos', 'Libro: Apellido, A. (Año). Título en cursiva. Editorial. Página web: Apellido, A. (Año, día mes). Título. Sitio. URL. Artículo: Apellido, A. (Año). Título. Revista, volumen(número), páginas. https://doi.org/...'],
  ['Cómo hacer un resumen de fuente', 'Lee completo, subraya ideas principales, escribe con tus palabras en un tercio del largo original y anota los datos de la fuente (autor, año, título) para citarla después.']
]);

CONOCIMIENTO_AGREGAR('admin', [
  ['Estados financieros', 'Balance general (activos = pasivos + patrimonio en una fecha), estado de resultados (ingresos − costos − gastos = utilidad en un periodo) y flujo de efectivo (cuánto dinero entró y salió).'],
  ['Débito y crédito', 'En la partida doble cada transacción afecta al menos dos cuentas: lo que se debita en una se acredita en otra por el mismo valor. Activos y gastos aumentan por el débito; pasivos, patrimonio e ingresos por el crédito.'],
  ['Presupuesto personal', 'Anota ingresos y gastos del mes. Regla 50-30-20: 50% necesidades, 30% gustos y 20% ahorro o pago de deudas. Ahorra primero, antes de gastar.'],
  ['Inventarios', 'Mercancía que una empresa guarda para vender o usar. Métodos de valoración: promedio ponderado y PEPS (primeras en entrar, primeras en salir). Exceso de inventario cuesta dinero; poco, causa ventas perdidas.'],
  ['Marketing: las 4P', 'Producto (qué se vende), precio (cuánto cuesta), plaza (dónde y cómo llega al cliente) y promoción (cómo se da a conocer). Primero se conoce bien al cliente y su necesidad.'],
  ['Liderazgo y trabajo en equipo', 'Un buen líder escucha, da ejemplo, delega y reconoce el trabajo de los demás. Un equipo funciona con un objetivo claro, roles definidos, comunicación y confianza.']
]);

CONOCIMIENTO_AGREGAR('estudio', [
  ['Técnica Pomodoro', 'Estudia 25 minutos sin distracciones, descansa 5; cada 4 rondas, descanso largo de 15 a 30 minutos. Aleja el celular mientras estudias.'],
  ['Repaso espaciado', 'Repasar varias veces con días de por medio (hoy, mañana, en 3 días, en una semana) se recuerda mucho mejor que estudiar todo la noche anterior.'],
  ['Recuperación activa', 'En vez de releer, cierra el cuaderno y explica el tema con tus palabras o respóndete preguntas. Si te cuesta recordarlo, es justo lo que hay que repasar.'],
  ['Mapas mentales y conceptuales', 'Mapa mental: idea central en el medio y ramas con palabras clave, colores y dibujos. Mapa conceptual: conceptos en cajas unidos por flechas con palabras de enlace («es», «tiene», «produce»).'],
  ['Tomar apuntes: método Cornell', 'Divide la hoja: columna izquierda para preguntas o palabras clave, derecha para las notas de clase y abajo un resumen corto. Al repasar, tapa la derecha y responde las preguntas.'],
  ['Cómo prepararse para un examen', 'Empieza unos días antes, haz un resumen o fichas, practica con ejercicios y exámenes viejos, duerme bien la noche anterior y desayuna. En el examen, lee todo, empieza por lo que sabes y revisa al final.'],
  ['Organizar el tiempo', 'Anota tareas y fechas en una agenda, divide los trabajos grandes en pasos pequeños con fecha, haz primero lo urgente e importante, y deja un rato libre para descansar y jugar.'],
  ['Pruebas Saber 11', 'Evalúa lectura crítica, matemáticas, sociales y ciudadanas, ciencias naturales e inglés. El puntaje global va de 0 a 500. Se prepara leyendo mucho, practicando preguntas tipo ICFES y repasando los temas de 10 y 11.']
], {n: 'Técnicas de estudio', e: '🧠', c: '#FFF4D6', libs: ['khan', 'colapr', 'youtube'], sopa: ['REPASO', 'RESUMEN', 'MAPA', 'AGENDA', 'EXAMEN', 'APUNTES', 'META', 'TIEMPO', 'LECTURA', 'PRACTICA']});
