// Aprende y Juega · Biblioteca de conocimiento de Aura (parte 1): matemáticas, cálculo, estadística, física y química.
// Son fichas que funcionan SIN internet: Aura las usa para responder al instante y Tareas con Aura las muestra por materia.
// Formato de cada ficha: ['Título', 'Explicación corta con ejemplo']. Para agregar una, copia una línea y cámbiala.
'use strict';

// Agrega fichas a una materia (o crea la materia si no existe). Se usa en conocimiento-1.js a conocimiento-4.js.
function CONOCIMIENTO_AGREGAR(id, fichas, nueva) {
  if (typeof TAR_MATERIAS === 'undefined') return;
  let m = TAR_MATERIAS.find(x => x.id === id);
  if (!m && nueva) { m = Object.assign({id, fichas: [], libs: ['wiki', 'khan', 'youtube'], nivel: 'ambos', c: '#EEE9FF'}, nueva); TAR_MATERIAS.splice(Math.max(0, TAR_MATERIAS.findIndex(x => x.id === 'invest')), 0, m); }
  if (!m) return;
  const ya = new Set(m.fichas.map(f => f[0].toLowerCase()));
  fichas.forEach(f => { if (!ya.has(f[0].toLowerCase())) { m.fichas.push(f); ya.add(f[0].toLowerCase()); } });
  if (typeof T_INDICE !== 'undefined') T_INDICE = null;   // el buscador se vuelve a armar con las fichas nuevas
}

CONOCIMIENTO_AGREGAR('mate', [
  ['Números naturales, enteros, racionales e irracionales', 'Naturales ℕ: 0, 1, 2, 3… Enteros ℤ: también los negativos (−3, −2…). Racionales ℚ: se escriben como fracción a/b (0,5 = 1/2; 0,333… = 1/3). Irracionales: no se escriben como fracción y sus decimales no se repiten (π, √2). Todos juntos forman los reales ℝ.'],
  ['Múltiplos y divisores', 'Un múltiplo de 4 es 4·n (4, 8, 12…). Un divisor de 12 lo divide exacto (1, 2, 3, 4, 6, 12). Reglas: divisible por 2 si termina en par; por 3 si la suma de cifras es múltiplo de 3; por 5 si termina en 0 o 5; por 9 si la suma de cifras es múltiplo de 9.'],
  ['Números primos', 'Un primo solo se divide entre 1 y sí mismo: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29… El 1 no es primo. Todo número se descompone en primos de una sola forma: 60 = 2²·3·5.'],
  ['MCD y MCM', 'Máximo común divisor: el mayor número que divide a ambos (MCD(12, 18) = 6). Mínimo común múltiplo: el menor múltiplo común (MCM(4, 6) = 12). Con primos: MCD toma los factores comunes con el menor exponente; MCM todos los factores con el mayor exponente.'],
  ['Números decimales', 'Para sumar o restar, alinea la coma. Para multiplicar, multiplica sin coma y cuenta los decimales de ambos factores. Para dividir entre un decimal, corre la coma del divisor y del dividendo el mismo número de lugares hasta que el divisor sea entero.'],
  ['Porcentajes', 'x% de N = N·x/100. 15% de 80 000 = 12 000. Aumentar 20%: multiplicar por 1,20. Descontar 20%: multiplicar por 0,80. Qué porcentaje es a de b: (a/b)·100.'],
  ['Regla de tres', 'Directa (más → más): si 3 cuadernos cuestan 9000, 5 cuestan 5·9000/3 = 15 000. Inversa (más → menos): si 4 obreros tardan 6 días, 8 obreros tardan 4·6/8 = 3 días.'],
  ['Razones y proporciones', 'Una razón compara dos cantidades (3:5). Una proporción iguala dos razones: a/b = c/d, y se cumple a·d = b·c (producto cruzado). Sirve para escalas: 1:100 000 significa que 1 cm del mapa son 1 km reales.'],
  ['Expresiones algebraicas', 'Términos semejantes tienen la misma parte literal (3x² y −5x²) y se suman sus coeficientes: −2x². Un monomio tiene un término; un polinomio, varios. El grado es el mayor exponente.'],
  ['Factorización', 'Factor común: 6x + 9 = 3(2x + 3). Diferencia de cuadrados: a² − b² = (a + b)(a − b). Trinomio x² + bx + c: busca dos números que sumen b y multipliquen c (x² + 5x + 6 = (x + 2)(x + 3)).'],
  ['Sistemas de ecuaciones 2×2', 'Dos ecuaciones con dos incógnitas. Sustitución: despeja una y reemplaza. Igualación: despeja la misma en las dos e iguala. Reducción: suma o resta para eliminar una. Ejemplo: x + y = 10, x − y = 2 → 2x = 12 → x = 6, y = 4.'],
  ['Inecuaciones', 'Se resuelven como ecuaciones, pero si multiplicas o divides por un negativo, el signo se invierte: −2x > 6 → x < −3. La solución es un intervalo: (−∞, −3).'],
  ['Valor absoluto', '|x| es la distancia de x al cero: |−7| = 7. |x| = 3 tiene dos soluciones: x = 3 o x = −3. |x| < 3 significa −3 < x < 3.'],
  ['Radicales', '√(a·b) = √a·√b · √(a/b) = √a/√b · ⁿ√(aᵐ) = a^(m/n). Simplificar: √50 = √(25·2) = 5√2. Racionalizar: 1/√2 = √2/2.'],
  ['Ángulos', 'Agudo < 90°, recto = 90°, obtuso entre 90° y 180°, llano = 180°. Complementarios suman 90°; suplementarios, 180°. En un triángulo los ángulos internos suman 180°; en un cuadrilátero, 360°.'],
  ['Triángulos', 'Por lados: equilátero (3 iguales), isósceles (2 iguales), escaleno (ninguno). Por ángulos: acutángulo, rectángulo, obtusángulo. Dos triángulos son semejantes si tienen ángulos iguales y lados proporcionales.'],
  ['Polígonos y perímetro', 'Perímetro = suma de los lados. La suma de ángulos internos de un polígono de n lados es (n − 2)·180°. Un hexágono regular tiene ángulos de 120°.'],
  ['Plano cartesiano', 'Eje x horizontal y eje y vertical. Un punto es (x, y). Distancia entre dos puntos: d = √((x₂ − x₁)² + (y₂ − y₁)²). Punto medio: ((x₁ + x₂)/2, (y₁ + y₂)/2).'],
  ['Recta: ecuación y pendiente', 'y = mx + b. Pendiente m = Δy/Δx. Rectas paralelas tienen la misma pendiente; perpendiculares cumplen m₁·m₂ = −1. Punto-pendiente: y − y₁ = m(x − x₁).'],
  ['Función cuadrática y parábola', 'f(x) = ax² + bx + c. Si a > 0 abre hacia arriba; si a < 0, hacia abajo. Vértice en x = −b/2a. Corta el eje x en las soluciones de ax² + bx + c = 0.'],
  ['Función exponencial', 'f(x) = a·bˣ. Si b > 1 crece (población, interés compuesto); si 0 < b < 1 decrece (desintegración). Interés compuesto: M = C(1 + i)ⁿ.'],
  ['Sucesiones aritméticas y geométricas', 'Aritmética: se suma una diferencia d (2, 5, 8…): aₙ = a₁ + (n − 1)d; suma Sₙ = n(a₁ + aₙ)/2. Geométrica: se multiplica una razón r (3, 6, 12…): aₙ = a₁·rⁿ⁻¹.'],
  ['Matrices', 'Arreglo de números en filas y columnas. Se suman término a término. Para multiplicar A·B, las columnas de A deben ser igual a las filas de B: cada término es fila × columna. El determinante 2×2 de [[a, b], [c, d]] es ad − bc.'],
  ['Vectores', 'Tienen magnitud, dirección y sentido. Suma: componente por componente. Magnitud de (x, y): √(x² + y²). Producto punto: a·b = a₁b₁ + a₂b₂ = |a||b|cos θ.'],
  ['Ley de senos y cosenos', 'Para cualquier triángulo. Senos: a/sen A = b/sen B = c/sen C. Cosenos: c² = a² + b² − 2ab·cos C (sirve cuando conoces dos lados y el ángulo entre ellos).'],
  ['Conjuntos', 'Unión A ∪ B: elementos de A o de B. Intersección A ∩ B: los que están en ambos. Diferencia A − B: los de A que no están en B. Complemento: los que no están en A. Se representan con diagramas de Venn.'],
  ['Lógica proposicional', 'Una proposición es verdadera o falsa. Conectores: ∧ (y), ∨ (o), → (si… entonces), ↔ (si y solo si), ¬ (no). «p → q» solo es falsa cuando p es verdadera y q es falsa.'],
  ['Notación científica', 'Se escribe a·10ⁿ con 1 ≤ a < 10. 3 500 000 = 3,5·10⁶ · 0,00042 = 4,2·10⁻⁴. Para multiplicar se multiplican las a y se suman los exponentes.'],
  ['Cómo resolver un problema de palabras', '1) Lee dos veces y subraya los datos. 2) Escribe qué te preguntan. 3) Elige la operación o plantea la ecuación con una letra para lo desconocido. 4) Resuelve. 5) Comprueba que la respuesta tenga sentido y escríbela con unidades.']
]);

CONOCIMIENTO_AGREGAR('calculo', [
  ['Dominio y rango', 'Dominio: los x donde la función existe (no dividir por cero, no raíz par de negativos, logaritmo solo de positivos). Rango: los valores de y que toma. Ejemplo: f(x) = √(x − 2) tiene dominio x ≥ 2.'],
  ['Composición e inversa', '(f∘g)(x) = f(g(x)). La inversa f⁻¹ deshace a f: si f(x) = 2x + 3, despejando x de y = 2x + 3 queda f⁻¹(x) = (x − 3)/2. Solo existe si f es inyectiva.'],
  ['Continuidad', 'f es continua en a si f(a) existe, el límite en a existe y ambos son iguales. Se ve como una gráfica sin saltos ni huecos. Polinomios, senos y cosenos son continuos en todo ℝ.'],
  ['Límites al infinito', 'Para cocientes de polinomios: si el grado de arriba es menor, el límite es 0; si son iguales, es el cociente de los coeficientes principales; si el de arriba es mayor, tiende a ±∞.'],
  ['Regla de la cadena', '(f(g(x)))′ = f′(g(x))·g′(x). Ejemplo: (sen(3x²))′ = cos(3x²)·6x. Se deriva «de afuera hacia adentro».'],
  ['Producto y cociente', '(f·g)′ = f′g + fg′. (f/g)′ = (f′g − fg′)/g². Ejemplo: (x²·eˣ)′ = 2x·eˣ + x²·eˣ.'],
  ['Derivada implícita', 'Cuando y no está despejada: deriva ambos lados respecto a x y recuerda que (y)′ = y′. En x² + y² = 25: 2x + 2y·y′ = 0 → y′ = −x/y.'],
  ['Aplicaciones de la derivada', 'La derivada es la pendiente de la tangente y la razón de cambio (velocidad = derivada de la posición). f′ > 0: crece; f′ < 0: decrece; f″ > 0: cóncava hacia arriba. Los puntos críticos (f′ = 0) son candidatos a máximo o mínimo.'],
  ['Integral indefinida: tabla', '∫xⁿ dx = xⁿ⁺¹/(n + 1) + C (n ≠ −1) · ∫1/x dx = ln|x| + C · ∫eˣ dx = eˣ + C · ∫sen x dx = −cos x + C · ∫cos x dx = sen x + C.'],
  ['Sustitución (cambio de variable)', 'Si ves una función y su derivada: ∫2x·cos(x²) dx, usa u = x², du = 2x dx → ∫cos u du = sen(x²) + C.'],
  ['Integración por partes', '∫u dv = uv − ∫v du. Elige u con LIATE (logarítmica, inversa trigonométrica, algebraica, trigonométrica, exponencial). ∫x·eˣ dx = x·eˣ − eˣ + C.'],
  ['Área entre curvas', 'Área = ∫ₐᵇ (f(x) − g(x)) dx, donde f está arriba de g en [a, b]. Los límites suelen ser los puntos donde las curvas se cortan.'],
  ['Sucesiones y series', 'Una serie suma infinitos términos. Geométrica: Σ arⁿ converge a a/(1 − r) si |r| < 1. La serie armónica Σ 1/n diverge. Criterios: comparación, razón (d’Alembert), integral.'],
  ['Series de Taylor', 'Aproximan funciones con polinomios: f(x) ≈ f(a) + f′(a)(x − a) + f″(a)(x − a)²/2! + … Ejemplos: eˣ = 1 + x + x²/2! + x³/3! + … · sen x = x − x³/3! + x⁵/5! − …'],
  ['Derivadas parciales', 'En f(x, y) se deriva respecto a una variable dejando la otra constante. Si f = x²y + 3y, entonces ∂f/∂x = 2xy y ∂f/∂y = x² + 3. El gradiente ∇f apunta hacia donde f crece más rápido.'],
  ['Ecuaciones diferenciales', 'Relacionan una función con sus derivadas. Separables: dy/dx = g(x)h(y) → ∫dy/h(y) = ∫g(x)dx. Ejemplo: dy/dt = ky → y = C·eᵏᵗ (crecimiento o decrecimiento exponencial).']
]);

CONOCIMIENTO_AGREGAR('estad', [
  ['Tipos de variables', 'Cualitativas: nominales (color, ciudad) u ordinales (nivel bajo, medio, alto). Cuantitativas: discretas (número de hermanos) o continuas (estatura, peso).'],
  ['Gráficos estadísticos', 'Barras: comparar categorías. Circular (torta): partes de un todo. Histograma: distribución de datos continuos por intervalos. Línea: cambios en el tiempo. Diagrama de caja: mediana, cuartiles y valores atípicos.'],
  ['Cuartiles y percentiles', 'Q1 deja el 25% de los datos debajo, Q2 es la mediana (50%) y Q3 el 75%. Rango intercuartílico RIC = Q3 − Q1. Un dato es atípico si está por debajo de Q1 − 1,5·RIC o encima de Q3 + 1,5·RIC.'],
  ['Probabilidad condicional', 'P(A|B) = P(A ∩ B)/P(B): la probabilidad de A sabiendo que pasó B. A y B son independientes si P(A ∩ B) = P(A)·P(B).'],
  ['Regla de la suma y del producto', 'Eventos excluyentes: P(A o B) = P(A) + P(B). En general: P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Independientes: P(A y B) = P(A)·P(B). Ejemplo: dos caras seguidas = 1/2·1/2 = 1/4.'],
  ['Teorema de Bayes', 'P(A|B) = P(B|A)·P(A)/P(B). Sirve para actualizar una probabilidad con información nueva, por ejemplo la probabilidad real de estar enfermo cuando una prueba sale positiva.'],
  ['Distribución binomial', 'n intentos independientes con probabilidad p de éxito: P(X = k) = C(n, k)·pᵏ·(1 − p)ⁿ⁻ᵏ. Media = np. Ejemplo: probabilidad de 2 caras en 4 lanzamientos = 6·(1/2)⁴ = 0,375.'],
  ['Puntaje z', 'z = (x − μ)/σ dice a cuántas desviaciones estándar está un dato de la media. En la normal, cerca del 68% de los datos está entre −1 y 1, el 95% entre −2 y 2 y el 99,7% entre −3 y 3.'],
  ['Correlación y regresión', 'El coeficiente r va de −1 a 1: cerca de 1 relación directa fuerte, cerca de −1 inversa fuerte, cerca de 0 sin relación lineal. La regresión lineal y = a + bx predice y a partir de x. Correlación no significa causalidad.'],
  ['Intervalo de confianza', 'Rango donde probablemente está el valor real de la población. Para una media con muestra grande: x̄ ± z·(s/√n); con 95% de confianza z ≈ 1,96. Más datos → intervalo más angosto.'],
  ['Prueba de hipótesis', 'H₀ (nula) dice que no hay efecto; H₁ (alternativa), que sí. Se calcula el valor p: si p < α (por lo general 0,05) se rechaza H₀. Error tipo I: rechazar H₀ siendo verdadera; tipo II: no rechazarla siendo falsa.'],
  ['Muestreo', 'Aleatorio simple (todos con la misma probabilidad), sistemático (cada k elementos), estratificado (por grupos, proporcional) y por conglomerados (se eligen grupos completos). Una muestra sesgada da conclusiones falsas.'],
  ['Encuestas bien hechas', 'Preguntas claras, cortas y neutrales (que no sugieran la respuesta). Opciones que cubran todas las posibilidades. Prueba la encuesta con pocas personas antes. Define la población y el tamaño de la muestra.']
]);

CONOCIMIENTO_AGREGAR('fisica', [
  ['Magnitudes escalares y vectoriales', 'Escalares tienen solo valor (masa, tiempo, temperatura). Vectoriales tienen valor, dirección y sentido (velocidad, fuerza, aceleración). Los vectores se suman por componentes.'],
  ['MRU y MRUA', 'MRU: velocidad constante, x = x₀ + v·t. MRUA: aceleración constante, v = v₀ + a·t · x = x₀ + v₀t + ½at² · v² = v₀² + 2aΔx.'],
  ['Caída libre y tiro vertical', 'Todo cae con g ≈ 9,8 m/s² (sin aire). Desde el reposo: v = g·t y h = ½g·t². Un objeto lanzado hacia arriba sube hasta que v = 0 y tarda lo mismo en subir que en bajar.'],
  ['Movimiento parabólico', 'Se separa en horizontal (velocidad constante vₓ = v₀cos θ) y vertical (caída libre con v_y = v₀sen θ − gt). El alcance máximo se logra con 45°: R = v₀²·sen(2θ)/g.'],
  ['Movimiento circular', 'Velocidad angular ω = 2π/T. Velocidad lineal v = ω·r. Aceleración centrípeta a = v²/r, dirigida al centro. Frecuencia f = 1/T (vueltas por segundo, Hz).'],
  ['Fuerzas comunes', 'Peso P = m·g. Normal: la superficie empuja perpendicular. Fricción f = μ·N (opuesta al movimiento). Tensión: la de cuerdas. Elástica (ley de Hooke): F = −k·x.'],
  ['Diagrama de cuerpo libre', 'Dibuja el objeto como un punto y todas las fuerzas que actúan sobre él como flechas. Elige ejes, descompone las fuerzas y aplica ΣF = m·a en cada eje.'],
  ['Gravitación universal', 'F = G·m₁·m₂/r², con G = 6,67·10⁻¹¹ N·m²/kg². Explica la órbita de planetas y satélites. Leyes de Kepler: órbitas elípticas, áreas iguales en tiempos iguales, T² ∝ r³.'],
  ['Potencia', 'P = W/t (vatios = julios por segundo). También P = F·v. 1 caballo de fuerza ≈ 746 W. El consumo eléctrico se mide en kWh: 1 kW durante 1 hora.'],
  ['Conservación de la energía', 'La energía no se crea ni se destruye, se transforma. Mecánica: Ec + Ep = constante si no hay fricción. Ec = ½mv² · Ep = m·g·h. Con fricción, parte se vuelve calor.'],
  ['Presión y fluidos', 'Presión P = F/A (pascales). En un líquido: P = ρ·g·h. Principio de Pascal: la presión se transmite igual en todo el fluido (prensa hidráulica). Principio de Arquímedes: el empuje es igual al peso del líquido desalojado.'],
  ['Temperatura y calor', 'La temperatura mide la agitación de las partículas; el calor es energía que pasa del cuerpo caliente al frío. Q = m·c·ΔT. K = °C + 273,15 · °F = 1,8·°C + 32. Se transmite por conducción, convección y radiación.'],
  ['Termodinámica', '1.ª ley: ΔU = Q − W (la energía se conserva). 2.ª ley: el calor fluye solo de caliente a frío y la entropía (desorden) de un sistema aislado aumenta. Ninguna máquina térmica convierte todo el calor en trabajo.'],
  ['Entropía', 'Mide el desorden o la cantidad de formas en que se pueden acomodar las partículas de un sistema. En un sistema aislado siempre tiende a aumentar (segunda ley de la termodinámica): por eso el hielo se derrite en un cuarto caliente y no al revés.'],
  ['Sonido', 'Onda mecánica longitudinal: necesita un medio. En el aire viaja a unos 343 m/s. Tono = frecuencia (grave o agudo); intensidad = amplitud (se mide en decibeles); timbre = forma de la onda. Eco: el sonido rebota.'],
  ['Luz y óptica', 'La luz viaja a 300 000 km/s en el vacío. Reflexión: ángulo de entrada = ángulo de salida. Refracción: se desvía al cambiar de medio (n₁·sen θ₁ = n₂·sen θ₂). Lentes convergentes enfocan; divergentes separan los rayos.'],
  ['Espectro electromagnético', 'De menor a mayor frecuencia: ondas de radio, microondas, infrarrojo, luz visible (rojo a violeta), ultravioleta, rayos X y gamma. Todas viajan a la velocidad de la luz; c = λ·f.'],
  ['Ley de Ohm y circuitos', 'V = I·R (voltios = amperios × ohmios). Potencia P = V·I. En serie: R = R₁ + R₂ y la corriente es la misma. En paralelo: 1/R = 1/R₁ + 1/R₂ y el voltaje es el mismo.'],
  ['Magnetismo', 'Los imanes tienen polo norte y sur: opuestos se atraen. Una corriente eléctrica crea un campo magnético (electroimán) y un imán que se mueve en una bobina crea corriente (inducción, base de los generadores).'],
  ['Física moderna', 'Relatividad (Einstein): nada viaja más rápido que la luz y E = m·c². Cuántica: la energía viene en paquetes (fotones, E = h·f) y las partículas también se comportan como ondas. El efecto fotoeléctrico explica las celdas solares.']
]);

CONOCIMIENTO_AGREGAR('quimica', [
  ['Estados de la materia', 'Sólido (forma y volumen fijos), líquido (volumen fijo, toma la forma del recipiente), gas (llena todo el espacio) y plasma. Cambios: fusión, solidificación, evaporación, condensación, sublimación y deposición.'],
  ['Mezclas y sustancias puras', 'Sustancia pura: elemento (O₂, Fe) o compuesto (H₂O). Mezcla homogénea: se ve una sola fase (agua con sal); heterogénea: se distinguen partes (arena con agua). Separación: filtración, decantación, destilación, evaporación, imantación.'],
  ['Propiedades de la materia', 'Generales (masa, volumen) y específicas (densidad, punto de fusión, punto de ebullición). Densidad = masa/volumen; el agua tiene 1 g/cm³. Cambio físico no cambia la sustancia; cambio químico sí (combustión, oxidación).'],
  ['Configuración electrónica', 'Los electrones llenan niveles y subniveles en orden: 1s 2s 2p 3s 3p 4s 3d 4p… (diagrama de Moeller). s admite 2, p 6, d 10 y f 14 electrones. Los electrones del último nivel (de valencia) definen cómo reacciona el átomo.'],
  ['Isótopos', 'Átomos del mismo elemento con distinto número de neutrones. Carbono-12 y carbono-14 tienen 6 protones, pero 6 y 8 neutrones. El número másico A = protones + neutrones.'],
  ['Propiedades periódicas', 'En la tabla, de izquierda a derecha aumentan la electronegatividad y la energía de ionización y disminuye el radio atómico; hacia abajo crece el radio. El flúor es el más electronegativo.'],
  ['Regla del octeto y Lewis', 'Los átomos tienden a quedar con 8 electrones en su último nivel (el hidrógeno con 2). En la estructura de Lewis se dibujan los electrones de valencia como puntos y los enlaces como pares compartidos.'],
  ['Nomenclatura inorgánica', 'Óxidos: metal + oxígeno (óxido de hierro III, Fe₂O₃). Hidróxidos: metal + OH (NaOH, hidróxido de sodio). Ácidos: hidrácidos (HCl, ácido clorhídrico) y oxácidos (H₂SO₄, ácido sulfúrico). Sales: metal + no metal (NaCl, cloruro de sodio).'],
  ['Tipos de reacciones', 'Síntesis (A + B → AB), descomposición (AB → A + B), sustitución simple (A + BC → AC + B), doble sustitución (AB + CD → AD + CB), combustión (combustible + O₂ → CO₂ + H₂O) y neutralización (ácido + base → sal + agua).'],
  ['Estequiometría', 'Usa la ecuación balanceada como receta. Pasos: gramos → moles (dividir por masa molar), relación de moles con los coeficientes, moles → gramos. Reactivo límite: el que se acaba primero y define cuánto producto sale.'],
  ['Soluciones y concentración', 'Soluto (lo que se disuelve) + solvente (el que disuelve, casi siempre agua). Molaridad M = moles de soluto/litros de solución. % m/m = (masa soluto/masa solución)·100. Diluir: C₁V₁ = C₂V₂.'],
  ['Oxidación y reducción', 'Oxidación: pierde electrones (sube su número de oxidación). Reducción: gana electrones. Siempre ocurren juntas (redox). Ejemplo: la corrosión del hierro y las pilas.'],
  ['Cinética y equilibrio', 'La velocidad de reacción aumenta con temperatura, concentración, superficie de contacto y catalizadores. En el equilibrio químico la reacción va en ambos sentidos a la misma velocidad; Le Chatelier: si se perturba, se desplaza para contrarrestar el cambio.'],
  ['Hidrocarburos', 'Solo carbono e hidrógeno. Alcanos (enlaces sencillos, CₙH₂ₙ₊₂: metano, etano, propano), alquenos (doble enlace), alquinos (triple enlace) y aromáticos (anillo de benceno).'],
  ['Grupos funcionales', 'Alcohol (−OH, etanol), aldehído (−CHO), cetona (C=O en medio, acetona), ácido carboxílico (−COOH, ácido acético del vinagre), éster (aromas de frutas), amina (−NH₂) y amida.'],
  ['Biomoléculas', 'Carbohidratos (energía: glucosa, almidón), lípidos (reserva de energía y membranas), proteínas (hechas de aminoácidos: enzimas, músculos) y ácidos nucleicos (ADN y ARN, la información genética).'],
  ['Química y ambiente', 'Lluvia ácida (óxidos de azufre y nitrógeno), efecto invernadero (CO₂, metano), destrucción de la capa de ozono (CFC) y contaminación por plásticos. Química verde: procesos con menos residuos y sustancias menos tóxicas.'],
  ['Seguridad en el laboratorio', 'Usa bata, gafas y guantes. Nunca huelas ni pruebes sustancias directamente. Siempre agrega el ácido al agua, nunca al revés. Lee las etiquetas y pictogramas de peligro. Lava todo y desecha los residuos donde indique el profesor.']
]);
