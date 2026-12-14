// Aprende y Juega · «Tareas con Aura»: datos que funcionan sin internet.
// Materias de bachillerato y universidad con fichas clave, bibliotecas gratuitas, herramientas de escritura,
// pasajes bíblicos católicos por tema (cita + idea explicada con palabras propias + enlace oficial) y oraciones.
'use strict';

// ---------- Bibliotecas y buscadores gratuitos ({q} = lo que se busca) ----------
// Donde la página no tiene buscador propio estable se usa la búsqueda de Google dentro de ese sitio.
const tarSitio = (dominio) => 'https://www.google.com/search?q=site%3A' + dominio + '+{q}';
const TAR_BIBLIOTECAS = [
  {id: 'wiki', n: 'Wikipedia en español', e: '📚', url: 'https://es.wikipedia.org/w/index.php?search={q}', d: 'Enciclopedia libre: buen punto de partida (confirma con otra fuente).'},
  {id: 'khan', n: 'Khan Academy en español', e: '🎓', url: 'https://es.khanacademy.org/search?page_search_query={q}', d: 'Videos y ejercicios de matemáticas, ciencias, economía y más.'},
  {id: 'colapr', n: 'Colombia Aprende (MinEducación)', e: '🇨🇴', url: tarSitio('colombiaaprende.edu.co'), d: 'Contenidos educativos oficiales de Colombia.'},
  {id: 'banrep', n: 'Enciclopedia Banrepcultural', e: '🏛️', url: 'https://enciclopedia.banrepcultural.org/index.php?search={q}', d: 'Historia, arte, geografía y cultura de Colombia.'},
  {id: 'bnc', n: 'Biblioteca Nacional de Colombia', e: '📖', url: tarSitio('bibliotecanacional.gov.co'), d: 'Libros y colecciones digitales colombianas.'},
  {id: 'cervantes', n: 'Biblioteca Virtual Miguel de Cervantes', e: '🖋️', url: tarSitio('cervantesvirtual.com'), d: 'Obras clásicas de la literatura en español.'},
  {id: 'gutenberg', n: 'Proyecto Gutenberg', e: '📜', url: 'https://www.gutenberg.org/ebooks/search/?query={q}', d: 'Libros clásicos gratis (dominio público).'},
  {id: 'wikisource', n: 'Wikisource en español', e: '📄', url: 'https://es.wikisource.org/w/index.php?search={q}', d: 'Textos originales: constituciones, poemas, documentos históricos.'},
  {id: 'rae', n: 'Diccionario de la RAE', e: '🔤', url: 'https://dle.rae.es/{q}', d: 'Significado oficial de las palabras.'},
  {id: 'fundeu', n: 'FundéuRAE', e: '✍️', url: 'https://www.fundeu.es/?s={q}', d: 'Dudas de ortografía y redacción.'},
  {id: 'scholar', n: 'Google Académico', e: '🔬', url: 'https://scholar.google.com/scholar?hl=es&q={q}', d: 'Artículos científicos, tesis y libros académicos.'},
  {id: 'scielo', n: 'SciELO', e: '🧪', url: 'https://search.scielo.org/?lang=es&q={q}', d: 'Revistas científicas de América Latina con texto completo gratis.'},
  {id: 'redalyc', n: 'Redalyc', e: '📑', url: tarSitio('redalyc.org'), d: 'Revistas científicas iberoamericanas de acceso abierto.'},
  {id: 'dialnet', n: 'Dialnet', e: '🗂️', url: 'https://dialnet.unirioja.es/buscar/documentos?querysDismax.DOCUMENTAL_TODO={q}', d: 'Artículos y tesis en español.'},
  {id: 'core', n: 'CORE (artículos abiertos)', e: '🌐', url: 'https://core.ac.uk/search?q={q}', d: 'Millones de artículos de investigación gratis.'},
  {id: 'geogebra', n: 'GeoGebra', e: '📐', url: 'https://www.geogebra.org/search/{q}', d: 'Gráficas, geometría y materiales interactivos.'},
  {id: 'desmos', n: 'Calculadora gráfica Desmos', e: '📈', url: 'https://www.desmos.com/calculator?lang=es', d: 'Grafica funciones al instante.'},
  {id: 'wolfram', n: 'WolframAlpha', e: '🧮', url: 'https://www.wolframalpha.com/input?i={q}', d: 'Resuelve y comprueba cálculos (en inglés).'},
  {id: 'phet', n: 'Simulaciones PhET', e: '⚛️', url: tarSitio('phet.colorado.edu/es'), d: 'Simulaciones de física, química y biología.'},
  {id: 'dane', n: 'DANE (estadísticas de Colombia)', e: '📊', url: tarSitio('dane.gov.co'), d: 'Datos oficiales: población, economía, censos.'},
  {id: 'banrepdatos', n: 'Banco de la República', e: '💵', url: tarSitio('banrep.gov.co'), d: 'Inflación, dólar, economía colombiana.'},
  {id: 'senado', n: 'Constitución y leyes (Secretaría del Senado)', e: '⚖️', url: tarSitio('secretariasenado.gov.co'), d: 'Texto oficial de la Constitución de 1991 y las leyes.'},
  {id: 'apa', n: 'Normas APA (guía)', e: '📝', url: 'https://normas-apa.org/?s={q}', d: 'Cómo citar y hacer referencias en APA 7.'},
  {id: 'youtube', n: 'Videos educativos (YouTube)', e: '▶️', url: 'https://www.youtube.com/results?search_query={q}+explicaci%C3%B3n', d: 'Busca explicaciones en video; elige canales educativos.'},
  {id: 'biblia', n: 'Biblia católica (sitio del Vaticano)', e: '✝️', url: 'https://www.vatican.va/archive/ESL0506/_INDEX.HTM', d: 'El libro del Pueblo de Dios, traducción oficial en español.'},
  {id: 'catecismo', n: 'Catecismo de la Iglesia Católica', e: '⛪', url: 'https://www.vatican.va/archive/catechism_sp/index_sp.html', d: 'Texto oficial del Catecismo en español.'},
  {id: 'evangelio', n: 'Evangelio del día (Vatican News)', e: '🕊️', url: 'https://www.vaticannews.va/es/evangelio-de-hoy.html', d: 'Lecturas y Evangelio de cada día.'}
];

// ---------- Materias: fichas clave (sin internet) ----------
// nivel: 'bach' bachillerato, 'uni' universidad, 'ambos'. libs: bibliotecas sugeridas. sopa: palabras para la sopa de letras.
const TAR_MATERIAS = [
  {id: 'mate', n: 'Matemáticas', e: '➗', c: '#DCEFFF', nivel: 'ambos', libs: ['khan', 'geogebra', 'wolfram', 'desmos', 'youtube'],
    sopa: ['ALGEBRA', 'ECUACION', 'FRACCION', 'POTENCIA', 'RAIZ', 'ANGULO', 'TRIANGULO', 'VARIABLE', 'FUNCION', 'TEOREMA'],
    fichas: [
      ['Orden de las operaciones', 'Primero paréntesis, luego potencias y raíces, después multiplicaciones y divisiones (de izquierda a derecha) y por último sumas y restas. Ejemplo: 3 + 4·2² = 3 + 4·4 = 19.'],
      ['Fracciones', 'Sumar: igualar denominadores (a/b + c/d = (ad + bc)/bd). Multiplicar: numerador por numerador y denominador por denominador. Dividir: multiplicar por la fracción invertida. Simplifica dividiendo arriba y abajo por el mismo número.'],
      ['Potencias', 'aᵐ·aⁿ = aᵐ⁺ⁿ · aᵐ/aⁿ = aᵐ⁻ⁿ · (aᵐ)ⁿ = aᵐⁿ · a⁰ = 1 · a⁻ⁿ = 1/aⁿ · a^(1/n) = ⁿ√a.'],
      ['Ecuación lineal', 'Deja la incógnita sola haciendo la misma operación a ambos lados. 3x + 5 = 20 → 3x = 15 → x = 5. Comprueba reemplazando: 3·5 + 5 = 20 ✔.'],
      ['Ecuación cuadrática', 'ax² + bx + c = 0 → x = (−b ± √(b² − 4ac)) / 2a. El discriminante b² − 4ac dice cuántas soluciones reales hay: positivo 2, cero 1, negativo ninguna.'],
      ['Productos notables', '(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · (a + b)(a − b) = a² − b². Factorizar es hacer el camino al revés.'],
      ['Teorema de Pitágoras', 'En un triángulo rectángulo: c² = a² + b² (c es la hipotenusa, el lado opuesto al ángulo recto). Ejemplo: catetos 3 y 4 → hipotenusa 5.'],
      ['Trigonometría básica', 'sen θ = opuesto/hipotenusa, cos θ = adyacente/hipotenusa, tan θ = opuesto/adyacente. Identidad: sen²θ + cos²θ = 1. 180° = π radianes.'],
      ['Áreas y volúmenes', 'Rectángulo b·h · triángulo b·h/2 · círculo πr² · perímetro del círculo 2πr · cubo a³ · cilindro πr²h · esfera (4/3)πr³.'],
      ['Funciones', 'Una función asigna a cada x un solo y. Lineal: y = mx + b (m pendiente, b corte con el eje y). Pendiente entre dos puntos: m = (y₂ − y₁)/(x₂ − x₁).'],
      ['Logaritmos', 'log_b(x) = y significa bʸ = x. log(ab) = log a + log b · log(a/b) = log a − log b · log(aⁿ) = n·log a.']
    ]},
  {id: 'calculo', n: 'Cálculo y precálculo', e: '∫', c: '#E9E1FF', nivel: 'uni', libs: ['khan', 'wolfram', 'desmos', 'geogebra', 'youtube'],
    sopa: ['LIMITE', 'DERIVADA', 'INTEGRAL', 'FUNCION', 'PENDIENTE', 'AREA', 'SERIE', 'CONTINUA', 'MAXIMO', 'MINIMO'],
    fichas: [
      ['Límites', 'lím x→a f(x) es el valor al que se acerca f cuando x se acerca a a. Si al reemplazar sale 0/0, factoriza, racionaliza o usa L’Hôpital.'],
      ['Derivada', 'Es la pendiente de la recta tangente (rapidez de cambio). Reglas: (xⁿ)′ = n·xⁿ⁻¹ · (uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v² · regla de la cadena: (f(g(x)))′ = f′(g(x))·g′(x).'],
      ['Derivadas comunes', '(sen x)′ = cos x · (cos x)′ = −sen x · (eˣ)′ = eˣ · (ln x)′ = 1/x · (constante)′ = 0.'],
      ['Máximos y mínimos', 'Busca donde f′(x) = 0 (puntos críticos). Si f″ > 0 es mínimo, si f″ < 0 es máximo. Revisa también los extremos del intervalo.'],
      ['Integral', 'Es la operación inversa de derivar y también el área bajo la curva. ∫xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1) · ∫1/x dx = ln|x| + C · ∫eˣ dx = eˣ + C.'],
      ['Teorema fundamental', '∫ de a a b de f(x) dx = F(b) − F(a), donde F es una antiderivada de f.'],
      ['Técnicas de integración', 'Sustitución (u = parte de adentro), por partes (∫u dv = uv − ∫v du), fracciones parciales y sustitución trigonométrica.']
    ]},
  {id: 'estad', n: 'Estadística y probabilidad', e: '📊', c: '#DDF5E8', nivel: 'ambos', libs: ['khan', 'dane', 'wolfram', 'youtube'],
    sopa: ['MEDIA', 'MEDIANA', 'MODA', 'MUESTRA', 'VARIANZA', 'GRAFICA', 'DATOS', 'AZAR', 'FRECUENCIA', 'PROMEDIO'],
    fichas: [
      ['Medidas de tendencia central', 'Media: suma de los datos ÷ cantidad. Mediana: el dato del medio cuando están ordenados. Moda: el dato que más se repite.'],
      ['Dispersión', 'Rango = mayor − menor. Varianza: promedio de los cuadrados de las distancias a la media. Desviación estándar = raíz de la varianza (cuánto se alejan los datos de la media).'],
      ['Tablas de frecuencia', 'Frecuencia absoluta (cuántas veces), relativa (absoluta ÷ total), acumulada (se va sumando). Gráficas: barras, circular, histograma, línea.'],
      ['Probabilidad', 'P(A) = casos favorables ÷ casos posibles (entre 0 y 1). P(no A) = 1 − P(A). Eventos independientes: P(A y B) = P(A)·P(B).'],
      ['Conteo', 'Permutaciones (importa el orden): n!/(n−r)!. Combinaciones (no importa el orden): n!/(r!(n−r)!).'],
      ['Población y muestra', 'La población es todo el grupo; la muestra es la parte que se estudia. Una muestra debe ser al azar y representativa para poder generalizar.'],
      ['Distribución normal', 'Tiene forma de campana. Cerca del 68 % de los datos queda a una desviación estándar de la media y cerca del 95 % a dos.']
    ]},
  {id: 'espanol', n: 'Lengua castellana y literatura', e: '📖', c: '#FFF1CC', nivel: 'ambos', libs: ['rae', 'fundeu', 'cervantes', 'gutenberg', 'wiki'],
    sopa: ['SUSTANTIVO', 'VERBO', 'ADJETIVO', 'METAFORA', 'POEMA', 'NOVELA', 'TILDE', 'ORACION', 'NARRADOR', 'ENSAYO'],
    fichas: [
      ['Reglas de la tilde', 'Agudas (acento en la última sílaba) llevan tilde si terminan en n, s o vocal: canción. Graves (penúltima) llevan tilde si NO terminan en n, s o vocal: árbol. Esdrújulas y sobresdrújulas siempre: música.'],
      ['Clases de palabras', 'Sustantivo (nombra), adjetivo (describe), verbo (acción o estado), adverbio (modifica al verbo: rápido, muy), pronombre (reemplaza al sustantivo), preposición (a, ante, con, de…), conjunción (y, pero, porque).'],
      ['La oración', 'Sujeto (de quién se habla) + predicado (lo que se dice del sujeto). El núcleo del predicado es el verbo. Ej.: «Mi hermana | estudia química».'],
      ['Géneros literarios', 'Narrativo (cuento, novela: hay narrador y personajes), lírico (poema: expresa sentimientos), dramático (teatro: diálogos para representar). También el ensayo (opinión argumentada).'],
      ['Figuras literarias', 'Metáfora (identifica sin «como»: «tus ojos son luceros»), símil (con «como»), personificación (cualidades humanas a cosas), hipérbole (exageración), anáfora (repetir al inicio de versos).'],
      ['Tipos de narrador', 'Primera persona (protagonista o testigo: «yo»), tercera persona omnisciente (lo sabe todo), tercera persona observador (solo cuenta lo que se ve), segunda persona («tú»).'],
      ['Textos argumentativos', 'Tienen tesis (tu posición), argumentos (razones con datos, ejemplos, autoridades) y conclusión. Usa conectores: además, sin embargo, por lo tanto, en conclusión.'],
      ['Literatura colombiana', 'Autores clave: Gabriel García Márquez (Cien años de soledad, realismo mágico), Jorge Isaacs (María), José Asunción Silva (Nocturno), Tomás Carrasquilla, Laura Restrepo, Héctor Abad Faciolince.']
    ]},
  {id: 'ingles', n: 'Inglés', e: '🇬🇧', c: '#FFE3D8', nivel: 'ambos', libs: ['khan', 'youtube', 'wiki'],
    sopa: ['VERB', 'NOUN', 'PAST', 'FUTURE', 'PRESENT', 'WORD', 'BOOK', 'SCHOOL', 'FRIEND', 'LEARN'],
    fichas: [
      ['Presente simple', 'Hábitos y verdades: I study, she studies (con he/she/it se agrega -s o -es). Negativo: don’t / doesn’t + verbo. Pregunta: Do/Does…?'],
      ['Presente continuo', 'Lo que pasa ahora: am/is/are + verbo-ing. «I am reading».'],
      ['Pasado simple', 'Verbos regulares terminan en -ed (played); los irregulares se aprenden (go → went, have → had). Negativo y pregunta con did + verbo base.'],
      ['Futuro', 'will + verbo (decisiones, predicciones) o be going to + verbo (planes). «I will help you», «I am going to travel».'],
      ['Presente perfecto', 'have/has + participio: experiencias o acciones con resultado ahora. «I have finished my homework».'],
      ['Condicionales', 'Cero: if + presente, presente (verdades). Primero: if + presente, will (posible). Segundo: if + pasado, would (imaginario).']
    ]},
  {id: 'bio', n: 'Biología', e: '🧬', c: '#DDF5E8', nivel: 'ambos', libs: ['khan', 'phet', 'wiki', 'scielo', 'youtube'],
    sopa: ['CELULA', 'ADN', 'GEN', 'ORGANO', 'TEJIDO', 'ECOSISTEMA', 'ESPECIE', 'MITOSIS', 'PROTEINA', 'ENZIMA'],
    fichas: [
      ['La célula', 'Unidad básica de la vida. Procariota (sin núcleo: bacterias) y eucariota (con núcleo: animales, plantas, hongos). Partes: membrana, citoplasma, núcleo, mitocondrias (energía), ribosomas (proteínas); las plantas además tienen pared celular y cloroplastos.'],
      ['ADN y genes', 'El ADN guarda la información hereditaria; un gen es un fragmento que tiene la instrucción para una proteína. Bases: adenina–timina y citosina–guanina.'],
      ['Mitosis y meiosis', 'Mitosis: una célula da 2 células iguales (crecimiento y reparación). Meiosis: da 4 células con la mitad de cromosomas (óvulos y espermatozoides).'],
      ['Genética de Mendel', 'Cada rasgo depende de dos alelos; el dominante (A) se expresa sobre el recesivo (a). Aa × Aa da 3/4 con el rasgo dominante y 1/4 con el recesivo.'],
      ['Fotosíntesis y respiración', 'Fotosíntesis: CO₂ + agua + luz → glucosa + O₂ (en los cloroplastos). Respiración celular: glucosa + O₂ → CO₂ + agua + energía (en las mitocondrias).'],
      ['Ecosistemas', 'Productores (plantas), consumidores (herbívoros, carnívoros), descomponedores (hongos, bacterias). La energía fluye en cadenas y redes tróficas. Colombia es uno de los países más biodiversos del mundo.'],
      ['Evolución', 'Darwin propuso la selección natural: los individuos mejor adaptados sobreviven y dejan más descendientes, y así las especies cambian con el tiempo.'],
      ['Sistemas del cuerpo', 'Digestivo, respiratorio, circulatorio, nervioso, endocrino, inmunológico, excretor, reproductor, locomotor. Trabajan juntos para mantener el equilibrio (homeostasis).']
    ]},
  {id: 'quimica', n: 'Química', e: '⚗️', c: '#FFDDEE', nivel: 'ambos', libs: ['khan', 'phet', 'wolfram', 'wiki', 'youtube'],
    sopa: ['ATOMO', 'MOLECULA', 'ENLACE', 'PROTON', 'ELECTRON', 'NEUTRON', 'ACIDO', 'BASE', 'MOL', 'REACCION'],
    fichas: [
      ['El átomo', 'Núcleo con protones (+) y neutrones; alrededor electrones (−). Número atómico Z = protones. Número másico A = protones + neutrones. Isótopos: mismo Z, distinto número de neutrones.'],
      ['Tabla periódica', 'Ordenada por número atómico. Filas = periodos, columnas = grupos (mismas propiedades). Metales a la izquierda, no metales a la derecha, gases nobles en el grupo 18.'],
      ['Enlaces químicos', 'Iónico (un metal cede electrones a un no metal: NaCl), covalente (comparten electrones: H₂O), metálico (mar de electrones).'],
      ['Balancear ecuaciones', 'La masa se conserva: debe haber los mismos átomos de cada elemento a cada lado. Se ajustan coeficientes, nunca los subíndices. 2H₂ + O₂ → 2H₂O.'],
      ['El mol', '1 mol = 6,022 × 10²³ partículas. Masa molar = masa de 1 mol (suma de las masas atómicas). moles = gramos ÷ masa molar.'],
      ['Ácidos, bases y pH', 'pH < 7 ácido, 7 neutro, > 7 básico. Ácido + base → sal + agua (neutralización).'],
      ['Química orgánica', 'Estudia compuestos del carbono. Hidrocarburos: alcanos (enlaces simples), alquenos (dobles), alquinos (triples). Grupos funcionales: alcohol (–OH), ácido carboxílico (–COOH), etc.'],
      ['Gases', 'Ley de los gases ideales: PV = nRT. Boyle: a temperatura constante, P·V se mantiene. Charles: a presión constante, V/T se mantiene (T en kelvin).']
    ]},
  {id: 'fisica', n: 'Física', e: '🚀', c: '#DCEFFF', nivel: 'ambos', libs: ['khan', 'phet', 'wolfram', 'youtube'],
    sopa: ['FUERZA', 'MASA', 'ENERGIA', 'VELOCIDAD', 'ONDA', 'TRABAJO', 'POTENCIA', 'NEWTON', 'GRAVEDAD', 'INERCIA'],
    fichas: [
      ['Movimiento', 'Velocidad = distancia ÷ tiempo. MRUA: v = v₀ + a·t, x = v₀·t + ½·a·t², v² = v₀² + 2·a·x. Caída libre: a = g ≈ 9,8 m/s².'],
      ['Leyes de Newton', '1) Inercia: un cuerpo sigue en reposo o en movimiento uniforme si no actúa una fuerza neta. 2) F = m·a. 3) Acción y reacción: fuerzas iguales y opuestas.'],
      ['Trabajo y energía', 'Trabajo W = F·d·cos θ. Energía cinética = ½·m·v². Potencial gravitatoria = m·g·h. La energía se conserva (no se crea ni se destruye, se transforma). Potencia = trabajo ÷ tiempo (vatios).'],
      ['Cantidad de movimiento', 'p = m·v. En los choques, si no hay fuerzas externas, la cantidad de movimiento total se conserva.'],
      ['Ondas', 'Velocidad = longitud de onda × frecuencia (v = λ·f). El sonido es una onda mecánica; la luz, electromagnética (300 000 km/s en el vacío).'],
      ['Electricidad', 'Ley de Ohm: V = I·R. Potencia eléctrica P = V·I. En serie la corriente es la misma; en paralelo el voltaje es el mismo.'],
      ['Unidades del SI', 'Metro (m), kilogramo (kg), segundo (s), amperio (A), kelvin (K), mol, candela. Fuerza en newtons (N = kg·m/s²), energía en julios (J).']
    ]},
  {id: 'historia', n: 'Historia (Colombia y mundo)', e: '🏛️', c: '#FFF1CC', nivel: 'ambos', libs: ['banrep', 'bnc', 'wiki', 'colapr', 'scielo'],
    sopa: ['COLONIA', 'REPUBLICA', 'BOLIVAR', 'MUISCA', 'GUERRA', 'PAZ', 'IMPERIO', 'REVOLUCION', 'TRATADO', 'CULTURA'],
    fichas: [
      ['Pueblos prehispánicos de Colombia', 'Muiscas (altiplano cundiboyacense, orfebrería, leyenda de El Dorado), taironas (Sierra Nevada de Santa Marta), zenúes (sistemas de canales), San Agustín (estatuas de piedra), quimbayas (orfebrería).'],
      ['Conquista y Colonia', 'Siglo XVI: llegada de los españoles. Santa Marta (1525), Cartagena (1533), Bogotá (1538). Virreinato de la Nueva Granada en el siglo XVIII. Sociedad por castas, encomienda y esclavitud.'],
      ['Independencia', '20 de julio de 1810: Grito de Independencia en Santa Fe. 7 de agosto de 1819: Batalla de Boyacá, liderada por Simón Bolívar y Francisco de Paula Santander. Luego nace la Gran Colombia (1819–1831).'],
      ['Siglo XIX y XX en Colombia', 'Guerras civiles entre liberales y conservadores; Constitución de 1886; Guerra de los Mil Días (1899–1902) y separación de Panamá (1903); El Bogotazo (9 de abril de 1948); el Frente Nacional (1958–1974); Constitución de 1991; Acuerdo de paz con las FARC (2016).'],
      ['Revoluciones que cambiaron el mundo', 'Revolución Industrial (siglo XVIII, máquinas y fábricas), Independencia de EE. UU. (1776), Revolución francesa (1789: libertad, igualdad, fraternidad; derechos del hombre), Revolución rusa (1917).'],
      ['Guerras mundiales', 'Primera Guerra Mundial (1914–1918). Segunda Guerra Mundial (1939–1945): Holocausto, bombas atómicas y, al final, creación de la ONU (1945). Después vino la Guerra Fría (EE. UU. vs. URSS) hasta 1991.'],
      ['Cómo analizar una fuente histórica', '¿Quién la escribió, cuándo y para qué? ¿Es fuente primaria (de la época) o secundaria (estudio posterior)? Compárala con otras fuentes antes de concluir.']
    ]},
  {id: 'geo', n: 'Geografía', e: '🗺️', c: '#DDF5E8', nivel: 'bach', libs: ['banrep', 'dane', 'wiki', 'colapr'],
    sopa: ['ANDES', 'AMAZONIA', 'CARIBE', 'PACIFICO', 'LLANOS', 'RIO', 'CLIMA', 'MAPA', 'RELIEVE', 'CUENCA'],
    fichas: [
      ['Regiones naturales de Colombia', 'Andina, Caribe, Pacífica, Orinoquía, Amazonía e Insular (San Andrés, Providencia, Santa Catalina y otras islas). Tres cordilleras: Occidental, Central y Oriental.'],
      ['Hidrografía de Colombia', 'Ríos principales: Magdalena (el más importante para la economía), Cauca, Atrato, Amazonas, Orinoco, Meta, Putumayo, Caquetá. Vertientes: Caribe, Pacífico, Orinoco, Amazonas y Catatumbo.'],
      ['Organización territorial', 'Colombia tiene 32 departamentos y Bogotá como Distrito Capital. Valledupar es la capital del Cesar.'],
      ['Coordenadas', 'Latitud: distancia al ecuador (norte o sur). Longitud: distancia al meridiano de Greenwich (este u oeste). Colombia está en el hemisferio norte y occidental, y la cruza el ecuador por el sur.'],
      ['Pisos térmicos', 'Cálido (0–1000 m), templado (1000–2000 m), frío (2000–3000 m), páramo (3000–4000 m) y nieves perpetuas (más de 4000 m). Más altura → menos temperatura.'],
      ['Continentes y océanos', 'Continentes: América, Europa, Asia, África, Oceanía y Antártida. Océanos: Pacífico (el más grande), Atlántico, Índico, Ártico y Antártico.']
    ]},
  {id: 'consti', n: 'Constitución, democracia y paz', e: '⚖️', c: '#E9E1FF', nivel: 'ambos', libs: ['senado', 'colapr', 'wiki', 'banrep'],
    sopa: ['DERECHO', 'DEBER', 'TUTELA', 'VOTO', 'CONGRESO', 'JUSTICIA', 'ESTADO', 'LEY', 'CIUDADANO', 'DEMOCRACIA'],
    fichas: [
      ['Constitución de 1991', 'Define a Colombia como Estado social de derecho, democrático, participativo y pluralista. Reconoce la diversidad étnica y cultural y los derechos fundamentales.'],
      ['Ramas del poder público', 'Ejecutiva (presidente, ministros, gobernadores, alcaldes), Legislativa (Congreso: Senado y Cámara de Representantes) y Judicial (cortes, jueces, Fiscalía). Además hay órganos de control (Procuraduría, Contraloría, Defensoría) y la organización electoral.'],
      ['Mecanismos de protección', 'Acción de tutela (protege derechos fundamentales de forma rápida), derecho de petición (pedir información o soluciones a una entidad), acción popular, acción de cumplimiento, habeas corpus.'],
      ['Mecanismos de participación', 'Voto, plebiscito, referendo, consulta popular, cabildo abierto, iniciativa legislativa y revocatoria del mandato. En el colegio: gobierno escolar, personero y consejo estudiantil.'],
      ['Derechos de niñas, niños y adolescentes', 'Están en el artículo 44 de la Constitución y en el Código de la Infancia y la Adolescencia (Ley 1098 de 2006). Sus derechos prevalecen sobre los de los demás.'],
      ['Convivencia y paz', 'Resolver conflictos con diálogo, escucha activa, mediación y acuerdos. La Cátedra de la Paz es obligatoria en los colegios de Colombia (Ley 1732 de 2014).']
    ]},
  {id: 'filo', n: 'Filosofía', e: '🤔', c: '#FFE3D8', nivel: 'ambos', libs: ['wiki', 'scholar', 'dialnet', 'gutenberg'],
    sopa: ['SOCRATES', 'PLATON', 'HUME', 'RAZON', 'ETICA', 'LOGICA', 'VERDAD', 'SABER', 'MITO', 'KANT'],
    fichas: [
      ['¿Qué es la filosofía?', 'Amor a la sabiduría: preguntarse por el ser (metafísica), el conocimiento (epistemología), el bien (ética), la belleza (estética), el razonamiento correcto (lógica) y la sociedad (filosofía política).'],
      ['Filosofía antigua', 'Presocráticos buscaron el origen de todo (arjé): Tales el agua, Heráclito el cambio. Sócrates: «solo sé que nada sé», método de preguntas (mayéutica). Platón: mundo de las ideas. Aristóteles: lógica, ética de la virtud y el término medio.'],
      ['Filosofía medieval', 'Unir fe y razón: San Agustín (la verdad está en el interior, Dios) y Santo Tomás de Aquino (cinco vías para demostrar la existencia de Dios).'],
      ['Filosofía moderna', 'Descartes: «pienso, luego existo» (racionalismo). Locke y Hume: el conocimiento viene de la experiencia (empirismo). Kant une ambos y propone el imperativo categórico.'],
      ['Filosofía contemporánea', 'Marx (trabajo y clases sociales), Nietzsche (crítica de los valores), existencialismo de Sartre (la libertad y la responsabilidad), Hannah Arendt (la banalidad del mal).'],
      ['Falacias', 'Ad hominem (atacar a la persona y no al argumento), hombre de paja (deformar lo que el otro dijo), falsa causa, generalización apresurada, apelar a la mayoría.']
    ]},
  {id: 'etica', n: 'Ética y valores', e: '💛', c: '#FFF1CC', nivel: 'ambos', libs: ['wiki', 'colapr', 'dialnet'],
    sopa: ['RESPETO', 'HONESTIDAD', 'EMPATIA', 'JUSTICIA', 'LIBERTAD', 'AMISTAD', 'BIEN', 'TOLERANCIA', 'BONDAD', 'VALOR'],
    fichas: [
      ['Moral y ética', 'La moral son las normas que vive una comunidad; la ética reflexiona sobre ellas y se pregunta por qué algo está bien o mal.'],
      ['Valores', 'Respeto, honestidad, responsabilidad, solidaridad, empatía, tolerancia, justicia, libertad. Se demuestran con acciones concretas, no solo con palabras.'],
      ['Dilemas éticos', 'Para resolverlos: identifica el problema, quiénes se afectan, las opciones, las consecuencias de cada una y qué valor defiende cada decisión.'],
      ['Proyecto de vida', 'Quién soy (fortalezas y debilidades), qué quiero (metas a corto, mediano y largo plazo), cómo lo logro (pasos, tiempos, apoyo) y cómo mido mi avance.']
    ]},
  {id: 'religion', n: 'Educación religiosa', e: '✝️', c: '#EEE9FF', nivel: 'ambos', libs: ['biblia', 'catecismo', 'evangelio', 'wiki'],
    sopa: ['FE', 'ORACION', 'BIBLIA', 'EVANGELIO', 'IGLESIA', 'AMOR', 'PERDON', 'ESPERANZA', 'MARIA', 'JESUS'],
    fichas: [
      ['La Biblia católica', 'Tiene 73 libros: 46 del Antiguo Testamento y 27 del Nuevo. Cómo leer una cita: «Juan 3, 16» o «Jn 3:16» = libro de Juan, capítulo 3, versículo 16.'],
      ['Los sacramentos', 'Siete: Bautismo, Confirmación, Eucaristía (de iniciación); Reconciliación y Unción de los enfermos (de curación); Orden sacerdotal y Matrimonio (al servicio de la comunidad).'],
      ['Los Evangelios', 'Mateo, Marcos, Lucas y Juan cuentan la vida, las enseñanzas, la muerte y la resurrección de Jesús. Los tres primeros se llaman sinópticos porque se parecen mucho.'],
      ['Tiempos litúrgicos', 'Adviento (preparación para la Navidad), Navidad, Tiempo ordinario, Cuaresma (40 días de preparación para la Pascua), Semana Santa, Pascua (50 días hasta Pentecostés).'],
      ['Lectio divina (leer la Biblia orando)', '1) Leer: ¿qué dice el texto? 2) Meditar: ¿qué me dice a mí? 3) Orar: ¿qué le digo a Dios? 4) Contemplar: quedarse en silencio. 5) Actuar: un compromiso concreto.'],
      ['Mandamientos y Bienaventuranzas', 'Los Diez Mandamientos están en Éxodo 20 y Deuteronomio 5. Jesús los resume en amar a Dios y al prójimo (Mateo 22, 37-39). Las Bienaventuranzas están en Mateo 5, 1-12.']
    ]},
  {id: 'econ', n: 'Ciencias económicas y políticas', e: '💹', c: '#DDF5E8', nivel: 'ambos', libs: ['banrepdatos', 'dane', 'khan', 'scielo', 'wiki'],
    sopa: ['OFERTA', 'DEMANDA', 'PRECIO', 'MERCADO', 'INFLACION', 'IMPUESTO', 'AHORRO', 'EMPRESA', 'DINERO', 'COMERCIO'],
    fichas: [
      ['Oferta y demanda', 'Si el precio sube, la demanda baja y la oferta sube. El precio de equilibrio es donde la cantidad que se ofrece es igual a la que se pide.'],
      ['Inflación', 'Es el aumento general de los precios. En Colombia el DANE la mide con el IPC y el Banco de la República usa la tasa de interés para controlarla.'],
      ['PIB', 'Producto Interno Bruto: valor de todos los bienes y servicios finales producidos en un país en un periodo. PIB per cápita = PIB ÷ población.'],
      ['Sectores económicos', 'Primario (agricultura, minería, pesca), secundario (industria, construcción), terciario (comercio, transporte, servicios).'],
      ['Sistemas políticos', 'Democracia (el pueblo elige), monarquía, dictadura. Ideologías: liberalismo, conservadurismo, socialismo. Separación de poderes (Montesquieu).'],
      ['Finanzas personales', 'Presupuesto = ingresos − gastos. Ahorra primero una parte fija. Interés simple: I = C·i·t. El interés compuesto hace crecer el ahorro (y también las deudas).']
    ]},
  {id: 'tecno', n: 'Tecnología e informática', e: '💻', c: '#DCEFFF', nivel: 'ambos', libs: ['khan', 'youtube', 'wiki'],
    sopa: ['HARDWARE', 'SOFTWARE', 'INTERNET', 'CODIGO', 'ROBOT', 'DATOS', 'RED', 'ALGORITMO', 'PANTALLA', 'MEMORIA'],
    fichas: [
      ['Hardware y software', 'Hardware: partes físicas (CPU, memoria RAM, disco, pantalla). Software: programas (sistema operativo como Android o Windows, y aplicaciones).'],
      ['Algoritmos', 'Pasos ordenados para resolver un problema. Se representan con diagramas de flujo o pseudocódigo. En Aprende y Juega puedes practicar en «Programa y crea juegos».'],
      ['Ofimática', 'Procesador de texto (Word, Docs), hoja de cálculo (Excel, Sheets: fórmulas como =SUMA(A1:A10)), presentaciones (PowerPoint, Slides).'],
      ['Ciudadanía digital', 'Contraseñas fuertes y privadas, no compartir datos personales, verificar noticias antes de compartirlas, respetar a los demás en línea y pedir ayuda a un adulto ante cualquier acoso.'],
      ['Inteligencia artificial', 'Programas que aprenden de datos para reconocer patrones o generar textos e imágenes. Pueden equivocarse: siempre verifica lo que dicen y cita tus fuentes.']
    ]},
  {id: 'arte', n: 'Educación artística', e: '🎨', c: '#FFDDEE', nivel: 'bach', libs: ['banrep', 'wiki', 'youtube'],
    sopa: ['COLOR', 'PINTURA', 'MUSICA', 'DANZA', 'TEATRO', 'DIBUJO', 'RITMO', 'ESCULTURA', 'CUMBIA', 'VALLENATO'],
    fichas: [
      ['Teoría del color', 'Primarios (rojo, amarillo, azul), secundarios (naranja, verde, violeta). Colores cálidos (rojo, naranja, amarillo) y fríos (azul, verde, violeta). Complementarios: opuestos en el círculo cromático.'],
      ['Elementos del arte', 'Punto, línea, forma, color, textura, espacio y valor (luz y sombra).'],
      ['Música colombiana', 'Vallenato (acordeón, caja y guacharaca; Festival de la Leyenda Vallenata en Valledupar), cumbia, bambuco, joropo, currulao, porro, salsa.'],
      ['Artistas colombianos', 'Fernando Botero (figuras voluminosas), Débora Arango, Alejandro Obregón, Omar Rayo, Doris Salcedo.']
    ]},
  {id: 'edfis', n: 'Educación física', e: '⚽', c: '#FFE3D8', nivel: 'bach', libs: ['wiki', 'youtube'],
    sopa: ['FUERZA', 'AGILIDAD', 'VELOCIDAD', 'ESTIRAR', 'BALON', 'EQUIPO', 'CANCHA', 'SALTO', 'CARRERA', 'DEPORTE'],
    fichas: [
      ['Capacidades físicas', 'Fuerza, resistencia, velocidad y flexibilidad (condicionales); coordinación y equilibrio (coordinativas).'],
      ['Partes de una clase', 'Calentamiento (preparar el cuerpo), parte principal y vuelta a la calma (estiramientos e hidratación).'],
      ['Reglas básicas', 'Fútbol: 11 jugadores por equipo. Baloncesto: 5 en cancha. Voleibol: 6 por equipo, sets a 25 puntos.']
    ]},
  {id: 'invest', n: 'Investigación, APA e ICONTEC', e: '🔎', c: '#E9E1FF', nivel: 'uni', libs: ['scholar', 'scielo', 'redalyc', 'dialnet', 'core', 'apa'],
    sopa: ['HIPOTESIS', 'OBJETIVO', 'MUESTRA', 'ENCUESTA', 'FUENTE', 'CITA', 'RESUMEN', 'MARCO', 'METODO', 'TESIS'],
    fichas: [
      ['Partes de un proyecto de investigación', 'Título, planteamiento del problema, pregunta, justificación, objetivos (general y específicos), marco teórico, metodología, cronograma, resultados esperados y referencias.'],
      ['Objetivos bien escritos', 'Empiezan con un verbo en infinitivo y se pueden medir: «Analizar…», «Identificar…», «Comparar…». El general responde la pregunta; los específicos son los pasos para lograrlo.'],
      ['Enfoques', 'Cuantitativo (números, encuestas, estadística), cualitativo (entrevistas, observación, significados) y mixto.'],
      ['Citas en APA 7', 'En el texto: (Apellido, año) o Apellido (año). Cita textual de menos de 40 palabras entre comillas con página: (García, 2020, p. 15). Referencia de libro: Apellido, I. (año). Título en cursiva. Editorial.'],
      ['Formato APA 7 (estudiantes)', 'Márgenes de 2,54 cm, letra de 12 puntos (por ejemplo Times New Roman), interlineado doble, sangría de 1,27 cm al inicio de cada párrafo, número de página arriba a la derecha y lista de referencias en orden alfabético.'],
      ['Normas ICONTEC', 'En Colombia muchos colegios piden NTC 1486: márgenes de 3 cm arriba, 3 cm izquierda, 2 cm derecha y 3 cm abajo, letra Arial 12 y portada con título, autor, institución, ciudad y año. Pregunta a tu docente la versión que pide.'],
      ['Fuentes confiables', 'Prefiere revistas científicas, libros, sitios .gov o .edu y organismos oficiales. Revisa autor, fecha y evidencia. Wikipedia sirve para empezar, pero cita las fuentes originales.'],
      ['Evitar el plagio', 'Toda idea que no sea tuya lleva cita. Parafrasear es decirlo con tus palabras Y citar. Los textos que te ayude a crear una IA debes revisarlos, entenderlos y escribirlos a tu manera.']
    ]},
  {id: 'admin', n: 'Administración y contabilidad', e: '🧾', c: '#DDF5E8', nivel: 'uni', libs: ['khan', 'scielo', 'dane', 'wiki'],
    sopa: ['ACTIVO', 'PASIVO', 'PATRIMONIO', 'BALANCE', 'COSTO', 'GASTO', 'INGRESO', 'CLIENTE', 'PLAN', 'META'],
    fichas: [
      ['Ecuación contable', 'Activo = Pasivo + Patrimonio. Los activos son lo que tiene la empresa, los pasivos lo que debe y el patrimonio lo que es de los dueños.'],
      ['Proceso administrativo', 'Planear, organizar, dirigir y controlar.'],
      ['Matriz DOFA', 'Debilidades y Fortalezas (internas), Oportunidades y Amenazas (externas). Sirve para crear estrategias.'],
      ['Punto de equilibrio', 'Cantidad = costos fijos ÷ (precio unitario − costo variable unitario). Por encima de ese número hay ganancia.']
    ]}
];

// ---------- Herramientas de escritura y creación (con Aura e IA) ----------
const TAR_TALLER = [
  {id: 'resumen', n: 'Resúmenes y esquemas', e: '🧾', c: '#DCEFFF', d: 'Pega un texto o toma foto: resumen, ideas clave, mapa conceptual o cuadro sinóptico.'},
  {id: 'ensayo', n: 'Ensayos', e: '📝', c: '#FFF1CC', d: 'Tesis, argumentos, introducción, desarrollo, conclusión y referencias.'},
  {id: 'redaccion', n: 'Redacción y corrección', e: '✍️', c: '#DDF5E8', d: 'Cartas, informes, crónicas, noticias, reseñas; Aura corrige ortografía y estilo.'},
  {id: 'cuento', n: 'Cuentos y poemas', e: '📚', c: '#FFDDEE', d: 'Inventa historias, fábulas, mitos y poemas paso a paso.'},
  {id: 'oratoria', n: 'Oratoria y exposiciones', e: '🎤', c: '#FFE3D8', d: 'Discurso, guion de exposición, práctica con cronómetro y consejos de Aura.'},
  {id: 'presentacion', n: 'Presentaciones (diapositivas)', e: '📽️', c: '#E9E1FF', d: 'Aura arma las diapositivas y las exportas a PowerPoint o PDF.'},
  {id: 'video', n: 'Guiones de video', e: '🎬', c: '#DCEFFF', d: 'Escenas, tomas, narración y música para un video de clase.'},
  {id: 'contenido', n: 'Creadora de contenido', e: '🌟', c: '#FFF1CC', d: 'Ideas para reels educativos, guion, títulos y hashtags, con reglas de seguridad.'},
  {id: 'sopa', n: 'Sopa de letras y repaso', e: '🔤', c: '#DDF5E8', d: 'Sopa de letras con las palabras de tu tema, para jugar o imprimir.'}
];

// Consejos de seguridad para crear contenido (se muestran siempre en «Creadora de contenido»)
const TAR_SEGURIDAD_REDES = [
  'Antes de publicar algo, muéstraselo a papá o mamá y pide permiso.',
  'Nunca muestres tu nombre completo, colegio, uniforme, dirección, barrio, placa del carro ni tu ubicación en tiempo real.',
  'Mantén tus cuentas privadas y acepta solo a personas que conoces en la vida real.',
  'No respondas mensajes de desconocidos ni hagas retos peligrosos. Si algo te incomoda, cuéntaselo a un adulto de confianza.',
  'Usa música y fotos libres de derechos o creadas por ti, y da crédito a los autores.',
  'Lo que se publica puede quedar para siempre: piensa si te gustaría verlo en 5 años.'
];

// ---------- Fe católica: pasajes por tema ----------
// Cada cita: [referencia, idea principal explicada con palabras propias]. El texto exacto se lee en la Biblia oficial (enlace).
const TAR_BIBLIA = [
  {tema: 'Amor', e: '❤️', citas: [
    ['1 Corintios 13, 4-7', 'San Pablo describe cómo es el amor verdadero: paciente, amable, sin envidia ni orgullo, que perdona y no se rinde.'],
    ['Juan 13, 34-35', 'Jesús da un mandamiento nuevo: amarnos unos a otros como Él nos ha amado; así nos reconocerán como sus discípulos.'],
    ['1 Juan 4, 7-8', 'El amor viene de Dios, porque Dios es amor; quien ama conoce a Dios.'],
    ['Mateo 22, 37-39', 'El mandamiento más importante: amar a Dios con todo el corazón y al prójimo como a uno mismo.']]},
  {tema: 'Perdón', e: '🤝', citas: [
    ['Mateo 18, 21-22', 'Pedro pregunta cuántas veces perdonar y Jesús responde «setenta veces siete»: siempre.'],
    ['Lucas 15, 11-32', 'Parábola del hijo pródigo: el padre recibe con alegría al hijo que vuelve arrepentido.'],
    ['Efesios 4, 32', 'Sean bondadosos y perdónense, así como Dios nos perdonó en Cristo.'],
    ['Lucas 23, 34', 'En la cruz Jesús pide al Padre que perdone a quienes lo crucifican.']]},
  {tema: 'Fe', e: '🙏', citas: [
    ['Hebreos 11, 1', 'La fe es la seguridad de lo que esperamos y la convicción de lo que no vemos.'],
    ['Mateo 17, 20', 'Con una fe pequeña como un grano de mostaza se pueden lograr cosas que parecen imposibles.'],
    ['Juan 20, 24-29', 'Tomás duda y Jesús resucitado le dice: felices los que creen sin haber visto.'],
    ['Marcos 9, 24', 'Un padre le dice a Jesús: «Creo, ayúdame en mi poca fe».']]},
  {tema: 'Esperanza', e: '🌅', citas: [
    ['Jeremías 29, 11', 'Dios tiene para su pueblo planes de paz y un futuro lleno de esperanza.'],
    ['Romanos 8, 28', 'Para quienes aman a Dios, todo contribuye al bien.'],
    ['Isaías 40, 31', 'Los que confían en el Señor renuevan sus fuerzas, como las águilas.'],
    ['Romanos 15, 13', 'Que el Dios de la esperanza los llene de alegría y paz.']]},
  {tema: 'Miedo y confianza', e: '🛡️', citas: [
    ['Isaías 41, 10', 'No temas, Dios está contigo y te sostiene.'],
    ['Salmo 23', 'El Señor es mi pastor: cuida, guía y acompaña incluso en los momentos oscuros.'],
    ['Josué 1, 9', 'Sé fuerte y valiente, porque Dios te acompaña a donde vayas.'],
    ['Mateo 6, 25-34', 'No vivan angustiados: Dios cuida de las aves y de las flores, y mucho más de ustedes. Busquen primero su Reino.'],
    ['Filipenses 4, 6-7', 'En vez de angustiarse, presenten a Dios sus peticiones con gratitud, y su paz cuidará el corazón.']]},
  {tema: 'Estudio y sabiduría', e: '📚', citas: [
    ['Santiago 1, 5', 'Si a alguien le falta sabiduría, que se la pida a Dios, que da con generosidad.'],
    ['Lucas 2, 41-52', 'Jesús, a los doce años, escucha y pregunta a los maestros en el Templo, y crece en sabiduría, estatura y gracia.'],
    ['Colosenses 3, 23', 'Todo lo que hagan, háganlo de corazón, como para el Señor: también las tareas.'],
    ['Proverbios 1, 7', 'El respeto a Dios es el principio de la sabiduría.'],
    ['Proverbios 16, 3', 'Pon tus proyectos en manos del Señor y saldrán adelante.']]},
  {tema: 'Jóvenes y valor personal', e: '🌟', citas: [
    ['1 Timoteo 4, 12', 'Que nadie te menosprecie por ser joven; sé ejemplo en tu manera de hablar, de vivir, en el amor, la fe y la pureza.'],
    ['Salmo 139', 'Dios nos conoce y nos formó desde el vientre de nuestra madre; somos una obra maravillosa.'],
    ['Génesis 1, 26-27', 'Dios creó al ser humano a su imagen y semejanza: hombre y mujer.'],
    ['Jeremías 1, 4-8', 'Dios llama a Jeremías siendo muy joven y le dice que no tenga miedo, porque estará con él.']]},
  {tema: 'Familia', e: '👨‍👩‍👧‍👧', citas: [
    ['Éxodo 20, 12', 'Honra a tu padre y a tu madre.'],
    ['Efesios 6, 1-4', 'Los hijos obedezcan a sus padres y los padres eduquen a sus hijos con paciencia, sin hacerlos enojar.'],
    ['Colosenses 3, 12-14', 'Revístanse de compasión, bondad, humildad y paciencia; sobre todo, del amor que une.'],
    ['Rut 1, 16', 'Rut le promete a su suegra Noemí no abandonarla: un ejemplo de lealtad familiar.']]},
  {tema: 'Amistad', e: '🫂', citas: [
    ['Proverbios 17, 17', 'El amigo ama en todo momento, y el hermano se prueba en la dificultad.'],
    ['Eclesiastés 4, 9-10', 'Mejor dos que uno: si uno cae, el otro lo levanta.'],
    ['Juan 15, 12-15', 'Jesús llama amigos a sus discípulos; el amor más grande es dar la vida por los amigos.'],
    ['Proverbios 27, 17', 'Como el hierro afila al hierro, un amigo ayuda a otro a ser mejor.']]},
  {tema: 'Gratitud', e: '🌻', citas: [
    ['1 Tesalonicenses 5, 16-18', 'Estén siempre alegres, oren sin cesar y den gracias en toda circunstancia.'],
    ['Lucas 17, 11-19', 'Jesús sana a diez leprosos y solo uno vuelve a darle las gracias.'],
    ['Salmo 136', 'Den gracias al Señor porque es bueno; su amor es para siempre.'],
    ['Salmo 100', 'Una invitación a servir al Señor con alegría y entrar a su casa dando gracias.']]},
  {tema: 'Oración', e: '🕯️', citas: [
    ['Mateo 6, 9-13', 'Jesús enseña el Padre Nuestro.'],
    ['Mateo 7, 7-8', 'Pidan y se les dará, busquen y encontrarán, llamen y se les abrirá.'],
    ['Lucas 11, 1-4', 'Los discípulos le piden a Jesús que les enseñe a orar.'],
    ['Mateo 6, 5-6', 'Ora en lo secreto, sin buscar que te vean; el Padre te escucha.']]},
  {tema: 'Servir y ayudar', e: '🧺', citas: [
    ['Mateo 25, 31-40', 'Lo que hacemos por el que tiene hambre, sed, frío o está solo, se lo hacemos a Jesús.'],
    ['Lucas 10, 25-37', 'El buen samaritano: el prójimo es quien ayuda al que lo necesita, sin importar de dónde sea.'],
    ['Juan 13, 1-15', 'Jesús lava los pies a sus discípulos y les pide servirse unos a otros.'],
    ['Gálatas 6, 2', 'Ayúdense a llevar las cargas unos de otros.']]},
  {tema: 'Humildad y bienaventuranzas', e: '🌱', citas: [
    ['Mateo 5, 1-12', 'Las Bienaventuranzas: felices los pobres de espíritu, los mansos, los misericordiosos, los que trabajan por la paz…'],
    ['Filipenses 2, 3-4', 'No hagan nada por rivalidad ni vanidad; consideren a los demás y busquen también su bien.'],
    ['Miqueas 6, 8', 'Lo que Dios pide: practicar la justicia, amar la misericordia y caminar humildemente con Él.'],
    ['Lucas 18, 9-14', 'El fariseo y el publicano: Dios escucha al que reconoce sus faltas con humildad.']]},
  {tema: 'Paz y justicia', e: '🕊️', citas: [
    ['Mateo 5, 9', 'Felices los que trabajan por la paz: serán llamados hijos de Dios.'],
    ['Juan 14, 27', 'Jesús deja su paz, una paz distinta a la del mundo; no se inquieten.'],
    ['Romanos 12, 17-21', 'No devuelvan mal por mal; venzan el mal haciendo el bien.'],
    ['Isaías 2, 4', 'Un día las armas se convertirán en herramientas de trabajo y no habrá más guerra.']]},
  {tema: 'Consuelo en la tristeza', e: '💧', citas: [
    ['Mateo 11, 28-30', 'Vengan a mí los que están cansados y agobiados, y yo los aliviaré.'],
    ['Juan 11, 32-36', 'Jesús llora por su amigo Lázaro: Dios comprende nuestro dolor.'],
    ['2 Corintios 1, 3-4', 'Dios nos consuela en las dificultades para que podamos consolar a otros.'],
    ['Apocalipsis 21, 3-5', 'Dios secará toda lágrima y hará nuevas todas las cosas.']]},
  {tema: 'Honestidad', e: '🪞', citas: [
    ['Juan 8, 31-32', 'La verdad los hará libres.'],
    ['Mateo 5, 37', 'Que su «sí» sea «sí» y su «no» sea «no».'],
    ['Efesios 4, 25', 'Dejen la mentira y díganse la verdad unos a otros.'],
    ['Lucas 16, 10', 'El que es fiel en lo poco también lo es en lo mucho.']]},
  {tema: 'Cuidar la creación', e: '🌎', citas: [
    ['Génesis 1, 1-31', 'Dios crea el mundo y ve que todo es bueno.'],
    ['Génesis 2, 15', 'Dios pone al ser humano en el jardín para cultivarlo y cuidarlo.'],
    ['Salmo 104', 'Un canto de alabanza por la naturaleza: montañas, ríos, animales y plantas.'],
    ['Salmo 8', 'Al mirar el cielo y las estrellas, el salmista se asombra de que Dios cuide al ser humano.']]},
  {tema: 'María, madre de Jesús', e: '💙', citas: [
    ['Lucas 1, 26-38', 'La Anunciación: el ángel Gabriel visita a María y ella responde «hágase en mí según tu palabra».'],
    ['Lucas 1, 39-56', 'María visita a su prima Isabel y canta el Magníficat.'],
    ['Juan 2, 1-11', 'En las bodas de Caná, María dice: «hagan lo que Él les diga».'],
    ['Juan 19, 25-27', 'Al pie de la cruz, Jesús entrega a María como madre al discípulo amado.']]},
  {tema: 'Navidad', e: '⭐', citas: [
    ['Lucas 2, 1-20', 'El nacimiento de Jesús en Belén y el anuncio a los pastores.'],
    ['Mateo 1, 18-25', 'José recibe en sueños el mensaje del ángel y acoge a María y al niño Jesús, el Emmanuel (Dios con nosotros).'],
    ['Mateo 2, 1-12', 'Los magos de Oriente siguen la estrella y adoran al niño.'],
    ['Juan 1, 1-14', 'La Palabra se hizo carne y habitó entre nosotros.']]},
  {tema: 'Semana Santa y Pascua', e: '✝️', citas: [
    ['Lucas 22, 14-20', 'La Última Cena: Jesús parte el pan y comparte el cáliz; origen de la Eucaristía.'],
    ['Juan 3, 16', 'Dios amó tanto al mundo que entregó a su Hijo para que tengamos vida eterna.'],
    ['Mateo 28, 1-10', 'La resurrección: las mujeres encuentran el sepulcro vacío y el ángel anuncia que Jesús vive.'],
    ['Lucas 24, 13-35', 'Los discípulos de Emaús reconocen a Jesús resucitado al partir el pan.']]},
  {tema: 'Espíritu Santo', e: '🔥', citas: [
    ['Hechos 2, 1-13', 'Pentecostés: el Espíritu Santo desciende sobre los apóstoles como lenguas de fuego.'],
    ['Gálatas 5, 22-23', 'Los frutos del Espíritu: amor, alegría, paz, paciencia, amabilidad, bondad, fidelidad, mansedumbre y dominio de sí.'],
    ['1 Corintios 12, 4-11', 'Hay diversidad de dones, pero un mismo Espíritu, para el bien de todos.'],
    ['Juan 14, 15-26', 'Jesús promete enviar al Espíritu Santo, que enseñará y recordará todo.']]}
];

// Oraciones tradicionales de la Iglesia (texto litúrgico de uso común)
const TAR_ORACIONES = [
  ['Padre Nuestro', 'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.'],
  ['Ave María', 'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.'],
  ['Gloria', 'Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.'],
  ['Ángel de la guarda', 'Ángel de mi guarda, dulce compañía, no me desampares ni de noche ni de día, hasta que me pongas en paz y alegría con todos los santos, Jesús y María. Amén.'],
  ['Oración antes de estudiar', 'Señor, ilumina mi mente y mi corazón para que entienda lo que estudio, lo recuerde y lo use para hacer el bien. Dame paciencia, concentración y alegría. Amén.']
];

// Plantillas de cuento sin internet (se combinan al azar)
const TAR_CUENTO = {
  personajes: ['una estudiante curiosa', 'un búho sabio', 'una científica joven', 'un perro astronauta', 'una niña inventora', 'un dragón tímido', 'una tortuga detective', 'un robot que quería sentir'],
  lugares: ['un pueblo junto al río Magdalena', 'la Sierra Nevada de Santa Marta', 'una biblioteca mágica', 'una estación espacial', 'un bosque de frailejones', 'una ciudad bajo el mar', 'el desierto de La Guajira'],
  problemas: ['perdió algo muy importante', 'descubrió un secreto antiguo', 'tenía que ganar un concurso', 'debía salvar a su comunidad', 'se perdió en el camino', 'tuvo miedo de hablar en público'],
  valores: ['la amistad', 'la valentía', 'la honestidad', 'la perseverancia', 'la solidaridad', 'el respeto por la naturaleza']
};
