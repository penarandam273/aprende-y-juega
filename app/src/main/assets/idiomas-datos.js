// Aprende y Juega · 🌍 Idiomas con Aura — contenido sin internet.
// Orden de los idiomas en cada fila: español | inglés | francés | portugués (Brasil) | italiano | alemán
'use strict';

const IDI_LENGUAS = {
  en: {n: 'Inglés', b: '🇺🇸', loc: 'en-US', i: 1, hola: 'Hello!'},
  fr: {n: 'Francés', b: '🇫🇷', loc: 'fr-FR', i: 2, hola: 'Bonjour !'},
  pt: {n: 'Portugués', b: '🇧🇷', loc: 'pt-BR', i: 3, hola: 'Olá!'},
  it: {n: 'Italiano', b: '🇮🇹', loc: 'it-IT', i: 4, hola: 'Ciao!'},
  de: {n: 'Alemán', b: '🇩🇪', loc: 'de-DE', i: 5, hola: 'Hallo!'}
};
const IDI_NIVELES = [
  {id: 'A1', n: 'Principiante', xp: 0, e: '🌱'},
  {id: 'A2', n: 'Básico', xp: 300, e: '🌿'},
  {id: 'B1', n: 'Intermedio', xp: 900, e: '🌳'},
  {id: 'B2', n: 'Intermedio alto', xp: 2000, e: '🏔️'},
  {id: 'C1', n: 'Avanzado', xp: 3500, e: '🚀'}
];

// vocabulario: es|en|fr|pt|it|de|emoji|nivel|tema
const IDI_VOCAB = `hola|hello|bonjour|olá|ciao|hallo|👋|A1|saludos
adiós|goodbye|au revoir|tchau|arrivederci|tschüss|👋|A1|saludos
gracias|thank you|merci|obrigado|grazie|danke|🙏|A1|saludos
por favor|please|s'il vous plaît|por favor|per favore|bitte|🙂|A1|saludos
sí|yes|oui|sim|sì|ja|✅|A1|saludos
no|no|non|não|no|nein|❌|A1|saludos
buenos días|good morning|bonjour|bom dia|buongiorno|guten Morgen|🌅|A1|saludos
buenas noches|good night|bonne nuit|boa noite|buonanotte|gute Nacht|🌙|A1|saludos
perdón|sorry|pardon|desculpe|scusa|Entschuldigung|😅|A1|saludos
amigo|friend|ami|amigo|amico|Freund|🤝|A1|personas
familia|family|famille|família|famiglia|Familie|👨‍👩‍👧|A1|personas
madre|mother|mère|mãe|madre|Mutter|👩|A1|personas
padre|father|père|pai|padre|Vater|👨|A1|personas
hermano|brother|frère|irmão|fratello|Bruder|👦|A1|personas
hermana|sister|sœur|irmã|sorella|Schwester|👧|A1|personas
niño|child|enfant|criança|bambino|Kind|🧒|A1|personas
profesor|teacher|professeur|professor|insegnante|Lehrer|🧑‍🏫|A1|personas
uno|one|un|um|uno|eins|1️⃣|A1|números
dos|two|deux|dois|due|zwei|2️⃣|A1|números
tres|three|trois|três|tre|drei|3️⃣|A1|números
cuatro|four|quatre|quatro|quattro|vier|4️⃣|A1|números
cinco|five|cinq|cinco|cinque|fünf|5️⃣|A1|números
seis|six|six|seis|sei|sechs|6️⃣|A1|números
siete|seven|sept|sete|sette|sieben|7️⃣|A1|números
ocho|eight|huit|oito|otto|acht|8️⃣|A1|números
nueve|nine|neuf|nove|nove|neun|9️⃣|A1|números
diez|ten|dix|dez|dieci|zehn|🔟|A1|números
cien|one hundred|cent|cem|cento|hundert|💯|A1|números
rojo|red|rouge|vermelho|rosso|rot|🔴|A1|colores
azul|blue|bleu|azul|blu|blau|🔵|A1|colores
verde|green|vert|verde|verde|grün|🟢|A1|colores
amarillo|yellow|jaune|amarelo|giallo|gelb|🟡|A1|colores
negro|black|noir|preto|nero|schwarz|⚫|A1|colores
blanco|white|blanc|branco|bianco|weiß|⚪|A1|colores
naranja|orange|orange|laranja|arancione|orange|🟠|A1|colores
perro|dog|chien|cachorro|cane|Hund|🐶|A1|animales
gato|cat|chat|gato|gatto|Katze|🐱|A1|animales
pájaro|bird|oiseau|pássaro|uccello|Vogel|🐦|A1|animales
pez|fish|poisson|peixe|pesce|Fisch|🐟|A1|animales
caballo|horse|cheval|cavalo|cavallo|Pferd|🐴|A1|animales
vaca|cow|vache|vaca|mucca|Kuh|🐮|A1|animales
agua|water|eau|água|acqua|Wasser|💧|A1|comida
pan|bread|pain|pão|pane|Brot|🍞|A1|comida
leche|milk|lait|leite|latte|Milch|🥛|A1|comida
manzana|apple|pomme|maçã|mela|Apfel|🍎|A1|comida
huevo|egg|œuf|ovo|uovo|Ei|🥚|A1|comida
arroz|rice|riz|arroz|riso|Reis|🍚|A1|comida
queso|cheese|fromage|queijo|formaggio|Käse|🧀|A1|comida
café|coffee|café|café|caffè|Kaffee|☕|A1|comida
casa|house|maison|casa|casa|Haus|🏠|A1|casa
puerta|door|porte|porta|porta|Tür|🚪|A1|casa
ventana|window|fenêtre|janela|finestra|Fenster|🪟|A1|casa
mesa|table|table|mesa|tavolo|Tisch|🪑|A1|casa
cama|bed|lit|cama|letto|Bett|🛏️|A1|casa
libro|book|livre|livro|libro|Buch|📖|A1|escuela
lápiz|pencil|crayon|lápis|matita|Bleistift|✏️|A1|escuela
escuela|school|école|escola|scuola|Schule|🏫|A1|escuela
cuaderno|notebook|cahier|caderno|quaderno|Heft|📓|A1|escuela
sol|sun|soleil|sol|sole|Sonne|☀️|A1|naturaleza
luna|moon|lune|lua|luna|Mond|🌙|A1|naturaleza
árbol|tree|arbre|árvore|albero|Baum|🌳|A1|naturaleza
flor|flower|fleur|flor|fiore|Blume|🌸|A1|naturaleza
cabeza|head|tête|cabeça|testa|Kopf|🙂|A1|cuerpo
mano|hand|main|mão|mano|Hand|✋|A1|cuerpo
ojo|eye|œil|olho|occhio|Auge|👁️|A1|cuerpo
boca|mouth|bouche|boca|bocca|Mund|👄|A1|cuerpo
comer|to eat|manger|comer|mangiare|essen|🍽️|A1|verbos
beber|to drink|boire|beber|bere|trinken|🥤|A1|verbos
dormir|to sleep|dormir|dormir|dormire|schlafen|😴|A1|verbos
hablar|to speak|parler|falar|parlare|sprechen|🗣️|A1|verbos
leer|to read|lire|ler|leggere|lesen|📚|A1|verbos
escribir|to write|écrire|escrever|scrivere|schreiben|✍️|A1|verbos
ir|to go|aller|ir|andare|gehen|🚶|A1|verbos
ser / estar|to be|être|ser / estar|essere / stare|sein|🟰|A1|verbos
tener|to have|avoir|ter|avere|haben|🤲|A1|verbos
grande|big|grand|grande|grande|groß|🐘|A1|adjetivos
pequeño|small|petit|pequeno|piccolo|klein|🐭|A1|adjetivos
feliz|happy|heureux|feliz|felice|glücklich|😊|A1|adjetivos
triste|sad|triste|triste|triste|traurig|😢|A1|adjetivos
hoy|today|aujourd'hui|hoje|oggi|heute|📅|A1|tiempo
mañana|tomorrow|demain|amanhã|domani|morgen|⏭️|A1|tiempo
ayer|yesterday|hier|ontem|ieri|gestern|⏮️|A1|tiempo
lunes|Monday|lundi|segunda-feira|lunedì|Montag|📆|A2|tiempo
sábado|Saturday|samedi|sábado|sabato|Samstag|📆|A2|tiempo
domingo|Sunday|dimanche|domingo|domenica|Sonntag|📆|A2|tiempo
semana|week|semaine|semana|settimana|Woche|🗓️|A2|tiempo
mes|month|mois|mês|mese|Monat|🗓️|A2|tiempo
año|year|année|ano|anno|Jahr|🎆|A2|tiempo
hora|hour|heure|hora|ora|Stunde|⏰|A2|tiempo
ciudad|city|ville|cidade|città|Stadt|🏙️|A2|lugares
calle|street|rue|rua|strada|Straße|🛣️|A2|lugares
tienda|store|magasin|loja|negozio|Geschäft|🏪|A2|lugares
hospital|hospital|hôpital|hospital|ospedale|Krankenhaus|🏥|A2|lugares
parque|park|parc|parque|parco|Park|🏞️|A2|lugares
playa|beach|plage|praia|spiaggia|Strand|🏖️|A2|lugares
restaurante|restaurant|restaurant|restaurante|ristorante|Restaurant|🍴|A2|lugares
aeropuerto|airport|aéroport|aeroporto|aeroporto|Flughafen|✈️|A2|lugares
izquierda|left|gauche|esquerda|sinistra|links|⬅️|A2|direcciones
derecha|right|droite|direita|destra|rechts|➡️|A2|direcciones
cerca|near|près|perto|vicino|nah|📍|A2|direcciones
lejos|far|loin|longe|lontano|weit|🗺️|A2|direcciones
dinero|money|argent|dinheiro|soldi|Geld|💵|A2|compras
precio|price|prix|preço|prezzo|Preis|🏷️|A2|compras
barato|cheap|bon marché|barato|economico|billig|👍|A2|compras
caro|expensive|cher|caro|caro|teuer|💸|A2|compras
comprar|to buy|acheter|comprar|comprare|kaufen|🛒|A2|compras
camisa|shirt|chemise|camisa|camicia|Hemd|👕|A2|ropa
zapatos|shoes|chaussures|sapatos|scarpe|Schuhe|👟|A2|ropa
lluvia|rain|pluie|chuva|pioggia|Regen|🌧️|A2|clima
calor|heat|chaleur|calor|caldo|Hitze|🥵|A2|clima
frío|cold|froid|frio|freddo|Kälte|🥶|A2|clima
trabajar|to work|travailler|trabalhar|lavorare|arbeiten|💼|A2|verbos
estudiar|to study|étudier|estudar|studiare|lernen|📘|A2|verbos
jugar|to play|jouer|brincar|giocare|spielen|⚽|A2|verbos
viajar|to travel|voyager|viajar|viaggiare|reisen|🧳|A2|verbos
cocinar|to cook|cuisiner|cozinhar|cucinare|kochen|🍳|A2|verbos
abrir|to open|ouvrir|abrir|aprire|öffnen|🔓|A2|verbos
cerrar|to close|fermer|fechar|chiudere|schließen|🔒|A2|verbos
ayudar|to help|aider|ajudar|aiutare|helfen|🆘|A2|verbos
necesitar|to need|avoir besoin de|precisar|avere bisogno di|brauchen|❗|A2|verbos
querer|to want|vouloir|querer|volere|wollen|💭|A2|verbos
poder|can|pouvoir|poder|potere|können|💪|A2|verbos
saber|to know|savoir|saber|sapere|wissen|🧠|A2|verbos
fácil|easy|facile|fácil|facile|einfach|👌|A2|adjetivos
difícil|difficult|difficile|difícil|difficile|schwierig|🧗|A2|adjetivos
rápido|fast|rapide|rápido|veloce|schnell|⚡|A2|adjetivos
lento|slow|lent|lento|lento|langsam|🐢|A2|adjetivos
cansado|tired|fatigué|cansado|stanco|müde|🥱|A2|adjetivos
enfermo|sick|malade|doente|malato|krank|🤒|A2|salud
médico|doctor|médecin|médico|medico|Arzt|🩺|A2|salud
dolor|pain|douleur|dor|dolore|Schmerz|🤕|A2|salud
desayuno|breakfast|petit-déjeuner|café da manhã|colazione|Frühstück|🥞|A2|comida
almuerzo|lunch|déjeuner|almoço|pranzo|Mittagessen|🍲|A2|comida
cena|dinner|dîner|jantar|cena|Abendessen|🍝|A2|comida
opinión|opinion|opinion|opinião|opinione|Meinung|💬|B1|ideas
experiencia|experience|expérience|experiência|esperienza|Erfahrung|🧭|B1|ideas
problema|problem|problème|problema|problema|Problem|🧩|B1|ideas
solución|solution|solution|solução|soluzione|Lösung|💡|B1|ideas
decisión|decision|décision|decisão|decisione|Entscheidung|⚖️|B1|ideas
futuro|future|avenir|futuro|futuro|Zukunft|🔮|B1|ideas
recuerdo|memory|souvenir|lembrança|ricordo|Erinnerung|🖼️|B1|ideas
medio ambiente|environment|environnement|meio ambiente|ambiente|Umwelt|🌎|B1|sociedad
reciclar|to recycle|recycler|reciclar|riciclare|recyceln|♻️|B1|sociedad
tecnología|technology|technologie|tecnologia|tecnologia|Technologie|💻|B1|sociedad
trabajo|job|travail|emprego|lavoro|Arbeit|🏢|B1|sociedad
entrevista|interview|entretien|entrevista|colloquio|Vorstellungsgespräch|🎤|B1|sociedad
salud|health|santé|saúde|salute|Gesundheit|❤️|B1|sociedad
aunque|although|bien que|embora|anche se|obwohl|🔀|B1|conectores
por lo tanto|therefore|donc|portanto|quindi|deshalb|➡️|B1|conectores
sin embargo|however|cependant|no entanto|tuttavia|jedoch|↔️|B1|conectores
además|besides|de plus|além disso|inoltre|außerdem|➕|B1|conectores
mientras|while|pendant que|enquanto|mentre|während|⏳|B1|conectores
recomendar|to recommend|recommander|recomendar|consigliare|empfehlen|👍|B1|verbos
mejorar|to improve|améliorer|melhorar|migliorare|verbessern|📈|B1|verbos
lograr|to achieve|réussir|conseguir|riuscire|erreichen|🏆|B1|verbos
explicar|to explain|expliquer|explicar|spiegare|erklären|🧑‍🏫|B1|verbos
proponer|to suggest|proposer|sugerir|proporre|vorschlagen|🗳️|B1|verbos
estar de acuerdo|to agree|être d'accord|concordar|essere d'accordo|zustimmen|🤝|B1|verbos
argumento|argument|argument|argumento|argomento|Argument|🧾|B2|debate
ventaja|advantage|avantage|vantagem|vantaggio|Vorteil|✅|B2|debate
desventaja|disadvantage|inconvénient|desvantagem|svantaggio|Nachteil|⚠️|B2|debate
evidencia|evidence|preuve|evidência|prova|Beweis|🔎|B2|debate
desarrollo|development|développement|desenvolvimento|sviluppo|Entwicklung|🌱|B2|sociedad
desigualdad|inequality|inégalité|desigualdade|disuguaglianza|Ungleichheit|⚖️|B2|sociedad
investigación|research|recherche|pesquisa|ricerca|Forschung|🔬|B2|ciencia
resultado|result|résultat|resultado|risultato|Ergebnis|📊|B2|ciencia
analizar|to analyze|analyser|analisar|analizzare|analysieren|🧮|B2|verbos
negociar|to negotiate|négocier|negociar|negoziare|verhandeln|🤝|B2|verbos
superar|to overcome|surmonter|superar|superare|überwinden|🧗|B2|verbos
imprescindible|essential|indispensable|imprescindível|indispensabile|unerlässlich|⭐|B2|adjetivos
sostenible|sustainable|durable|sustentável|sostenibile|nachhaltig|🌿|B2|adjetivos
matiz|nuance|nuance|nuance|sfumatura|Nuance|🎨|C1|lengua
ambiguo|ambiguous|ambigu|ambíguo|ambiguo|mehrdeutig|❓|C1|lengua
perspectiva|perspective|perspective|perspectiva|prospettiva|Perspektive|🔭|C1|ideas
implicación|implication|implication|implicação|implicazione|Auswirkung|🧷|C1|ideas
cuestionar|to question|remettre en question|questionar|mettere in discussione|hinterfragen|🤔|C1|verbos
abarcar|to encompass|englober|abranger|comprendere|umfassen|🌐|C1|verbos`.split('\n').map(l => { const p = l.split('|'); return {t: p.slice(0, 6), e: p[6], nivel: p[7], tema: p[8]}; });

// frases para pronunciar: es|en|fr|pt|it|de|nivel
const IDI_FRASES = `Me llamo Ana.|My name is Ana.|Je m'appelle Ana.|Meu nome é Ana.|Mi chiamo Ana.|Ich heiße Ana.|A1
¿Cómo estás?|How are you?|Comment ça va ?|Como você está?|Come stai?|Wie geht es dir?|A1
Estoy muy bien, gracias.|I am very well, thank you.|Je vais très bien, merci.|Estou muito bem, obrigado.|Sto molto bene, grazie.|Mir geht es sehr gut, danke.|A1
Tengo doce años.|I am twelve years old.|J'ai douze ans.|Eu tenho doze anos.|Ho dodici anni.|Ich bin zwölf Jahre alt.|A1
Vivo en Colombia.|I live in Colombia.|J'habite en Colombie.|Eu moro na Colômbia.|Vivo in Colombia.|Ich wohne in Kolumbien.|A1
Me gusta leer libros.|I like reading books.|J'aime lire des livres.|Eu gosto de ler livros.|Mi piace leggere libri.|Ich lese gern Bücher.|A1
Mi color favorito es el azul.|My favorite color is blue.|Ma couleur préférée est le bleu.|Minha cor favorita é azul.|Il mio colore preferito è il blu.|Meine Lieblingsfarbe ist Blau.|A1
Tengo un perro y un gato.|I have a dog and a cat.|J'ai un chien et un chat.|Eu tenho um cachorro e um gato.|Ho un cane e un gatto.|Ich habe einen Hund und eine Katze.|A1
¿Dónde está el baño?|Where is the bathroom?|Où sont les toilettes ?|Onde fica o banheiro?|Dov'è il bagno?|Wo ist die Toilette?|A2
¿Cuánto cuesta esto?|How much does this cost?|Combien ça coûte ?|Quanto custa isso?|Quanto costa questo?|Wie viel kostet das?|A2
Quisiera un vaso de agua, por favor.|I would like a glass of water, please.|Je voudrais un verre d'eau, s'il vous plaît.|Eu gostaria de um copo de água, por favor.|Vorrei un bicchiere d'acqua, per favore.|Ich hätte gern ein Glas Wasser, bitte.|A2
Ayer fui al parque con mi familia.|Yesterday I went to the park with my family.|Hier, je suis allée au parc avec ma famille.|Ontem eu fui ao parque com a minha família.|Ieri sono andata al parco con la mia famiglia.|Gestern bin ich mit meiner Familie in den Park gegangen.|A2
El fin de semana voy a visitar a mis abuelos.|This weekend I am going to visit my grandparents.|Ce week-end, je vais rendre visite à mes grands-parents.|No fim de semana eu vou visitar meus avós.|Questo fine settimana andrò a trovare i miei nonni.|Am Wochenende besuche ich meine Großeltern.|A2
Gira a la derecha y sigue derecho.|Turn right and go straight ahead.|Tournez à droite et allez tout droit.|Vire à direita e siga em frente.|Gira a destra e vai dritto.|Biegen Sie rechts ab und gehen Sie geradeaus.|A2
Creo que la tecnología nos ayuda a aprender.|I think technology helps us learn.|Je pense que la technologie nous aide à apprendre.|Eu acho que a tecnologia nos ajuda a aprender.|Penso che la tecnologia ci aiuti a imparare.|Ich glaube, dass Technologie uns beim Lernen hilft.|B1
Si tuviera más tiempo, aprendería a tocar guitarra.|If I had more time, I would learn to play the guitar.|Si j'avais plus de temps, j'apprendrais à jouer de la guitare.|Se eu tivesse mais tempo, aprenderia a tocar violão.|Se avessi più tempo, imparerei a suonare la chitarra.|Wenn ich mehr Zeit hätte, würde ich Gitarre spielen lernen.|B1
He estudiado inglés durante dos años.|I have studied English for two years.|J'étudie l'anglais depuis deux ans.|Eu estudo inglês há dois anos.|Studio inglese da due anni.|Ich lerne seit zwei Jahren Englisch.|B1
Deberíamos reciclar más para cuidar el planeta.|We should recycle more to take care of the planet.|Nous devrions recycler davantage pour protéger la planète.|Nós deveríamos reciclar mais para cuidar do planeta.|Dovremmo riciclare di più per proteggere il pianeta.|Wir sollten mehr recyceln, um den Planeten zu schützen.|B1
Aunque estaba cansada, terminé la tarea.|Although I was tired, I finished my homework.|Bien que j'étais fatiguée, j'ai fini mes devoirs.|Embora estivesse cansada, terminei a lição de casa.|Anche se ero stanca, ho finito i compiti.|Obwohl ich müde war, habe ich die Hausaufgaben gemacht.|B1
Por un lado tiene ventajas, pero por otro lado tiene riesgos.|On the one hand it has advantages, but on the other hand it has risks.|D'un côté, cela a des avantages, mais de l'autre, cela comporte des risques.|Por um lado tem vantagens, mas por outro lado tem riscos.|Da un lato ha dei vantaggi, ma dall'altro comporta dei rischi.|Einerseits hat es Vorteile, andererseits birgt es Risiken.|B2
Es fundamental que todos tengan acceso a la educación.|It is essential that everyone has access to education.|Il est essentiel que tout le monde ait accès à l'éducation.|É fundamental que todos tenham acesso à educação.|È fondamentale che tutti abbiano accesso all'istruzione.|Es ist wichtig, dass alle Zugang zu Bildung haben.|B2
Si me lo hubieras dicho antes, te habría ayudado.|If you had told me earlier, I would have helped you.|Si tu me l'avais dit plus tôt, je t'aurais aidé.|Se você tivesse me dito antes, eu teria ajudado.|Se me l'avessi detto prima, ti avrei aiutato.|Wenn du es mir früher gesagt hättest, hätte ich dir geholfen.|B2
Cabe destacar que los resultados dependen de muchos factores.|It is worth noting that the results depend on many factors.|Il convient de souligner que les résultats dépendent de nombreux facteurs.|Vale destacar que os resultados dependem de muitos fatores.|Va sottolineato che i risultati dipendono da molti fattori.|Es ist hervorzuheben, dass die Ergebnisse von vielen Faktoren abhängen.|C1`.split('\n').map(l => { const p = l.split('|'); return {t: p.slice(0, 6), nivel: p[6]}; });

// conversaciones guiadas (sin internet): escena, nivel, turnos [pregunta de Aura, [respuestas posibles]]
const IDI_CHARLAS = [
  {e: '👋 Presentarse', nivel: 'A1', turnos: [
    [['¡Hola! ¿Cómo te llamas?', 'Hi! What is your name?', 'Salut ! Comment tu t\'appelles ?', 'Oi! Qual é o seu nome?', 'Ciao! Come ti chiami?', 'Hallo! Wie heißt du?'],
      [['Me llamo Jana.', 'My name is Jana.', 'Je m\'appelle Jana.', 'Meu nome é Jana.', 'Mi chiamo Jana.', 'Ich heiße Jana.'], ['Soy Jana.', 'I am Jana.', 'Je suis Jana.', 'Eu sou a Jana.', 'Sono Jana.', 'Ich bin Jana.']]],
    [['¿Cuántos años tienes?', 'How old are you?', 'Quel âge as-tu ?', 'Quantos anos você tem?', 'Quanti anni hai?', 'Wie alt bist du?'],
      [['Tengo doce años.', 'I am twelve years old.', 'J\'ai douze ans.', 'Tenho doze anos.', 'Ho dodici anni.', 'Ich bin zwölf Jahre alt.'], ['Tengo quince años.', 'I am fifteen years old.', 'J\'ai quinze ans.', 'Tenho quinze anos.', 'Ho quindici anni.', 'Ich bin fünfzehn Jahre alt.']]],
    [['¿De dónde eres?', 'Where are you from?', 'D\'où viens-tu ?', 'De onde você é?', 'Di dove sei?', 'Woher kommst du?'],
      [['Soy de Colombia.', 'I am from Colombia.', 'Je viens de Colombie.', 'Eu sou da Colômbia.', 'Sono colombiana.', 'Ich komme aus Kolumbien.'], ['Vivo en Valledupar.', 'I live in Valledupar.', 'J\'habite à Valledupar.', 'Eu moro em Valledupar.', 'Vivo a Valledupar.', 'Ich wohne in Valledupar.']]],
    [['¿Qué te gusta hacer?', 'What do you like to do?', 'Qu\'est-ce que tu aimes faire ?', 'O que você gosta de fazer?', 'Cosa ti piace fare?', 'Was machst du gern?'],
      [['Me gusta dibujar.', 'I like to draw.', 'J\'aime dessiner.', 'Eu gosto de desenhar.', 'Mi piace disegnare.', 'Ich zeichne gern.'], ['Me gusta jugar fútbol.', 'I like to play soccer.', 'J\'aime jouer au foot.', 'Eu gosto de jogar futebol.', 'Mi piace giocare a calcio.', 'Ich spiele gern Fußball.']]]]},
  {e: '🍔 En el restaurante', nivel: 'A2', turnos: [
    [['Buenas tardes. ¿Qué desea comer?', 'Good afternoon. What would you like to eat?', 'Bonjour. Qu\'est-ce que vous désirez manger ?', 'Boa tarde. O que você deseja comer?', 'Buon pomeriggio. Cosa desidera mangiare?', 'Guten Tag. Was möchten Sie essen?'],
      [['Quisiera una pizza, por favor.', 'I would like a pizza, please.', 'Je voudrais une pizza, s\'il vous plaît.', 'Eu gostaria de uma pizza, por favor.', 'Vorrei una pizza, per favore.', 'Ich hätte gern eine Pizza, bitte.'], ['Una sopa y arroz, por favor.', 'A soup and rice, please.', 'Une soupe et du riz, s\'il vous plaît.', 'Uma sopa e arroz, por favor.', 'Una zuppa e del riso, per favore.', 'Eine Suppe und Reis, bitte.']]],
    [['¿Y para beber?', 'And to drink?', 'Et comme boisson ?', 'E para beber?', 'E da bere?', 'Und zu trinken?'],
      [['Un jugo de naranja.', 'An orange juice.', 'Un jus d\'orange.', 'Um suco de laranja.', 'Un succo d\'arancia.', 'Einen Orangensaft.'], ['Agua, por favor.', 'Water, please.', 'De l\'eau, s\'il vous plaît.', 'Água, por favor.', 'Acqua, per favore.', 'Wasser, bitte.']]],
    [['¿Algo más?', 'Anything else?', 'Autre chose ?', 'Mais alguma coisa?', 'Altro?', 'Sonst noch etwas?'],
      [['No, gracias. La cuenta, por favor.', 'No, thank you. The check, please.', 'Non, merci. L\'addition, s\'il vous plaît.', 'Não, obrigado. A conta, por favor.', 'No, grazie. Il conto, per favore.', 'Nein, danke. Die Rechnung, bitte.'], ['Sí, un postre de chocolate.', 'Yes, a chocolate dessert.', 'Oui, un dessert au chocolat.', 'Sim, uma sobremesa de chocolate.', 'Sì, un dolce al cioccolato.', 'Ja, ein Schokoladendessert.']]]]},
  {e: '🗺️ Pedir direcciones', nivel: 'A2', turnos: [
    [['¿Te puedo ayudar?', 'Can I help you?', 'Je peux t\'aider ?', 'Posso te ajudar?', 'Posso aiutarti?', 'Kann ich dir helfen?'],
      [['Sí, ¿dónde está la biblioteca?', 'Yes, where is the library?', 'Oui, où est la bibliothèque ?', 'Sim, onde fica a biblioteca?', 'Sì, dov\'è la biblioteca?', 'Ja, wo ist die Bibliothek?'], ['Busco la estación de bus.', 'I am looking for the bus station.', 'Je cherche la gare routière.', 'Estou procurando a rodoviária.', 'Cerco la stazione degli autobus.', 'Ich suche den Busbahnhof.']]],
    [['Sigue derecho y gira a la izquierda.', 'Go straight and turn left.', 'Va tout droit et tourne à gauche.', 'Siga em frente e vire à esquerda.', 'Vai dritto e gira a sinistra.', 'Geh geradeaus und dann links.'],
      [['¿Está lejos?', 'Is it far?', 'C\'est loin ?', 'É longe?', 'È lontano?', 'Ist es weit?'], ['Muchas gracias.', 'Thank you very much.', 'Merci beaucoup.', 'Muito obrigado.', 'Grazie mille.', 'Vielen Dank.']]]]},
  {e: '💬 Dar tu opinión', nivel: 'B1', turnos: [
    [['¿Qué opinas de usar celulares en clase?', 'What do you think about using phones in class?', 'Que penses-tu de l\'utilisation des téléphones en classe ?', 'O que você acha de usar celulares na aula?', 'Cosa pensi dell\'uso dei telefoni in classe?', 'Was hältst du von Handys im Unterricht?'],
      [['Creo que pueden ayudar si los usamos para aprender.', 'I think they can help if we use them to learn.', 'Je pense qu\'ils peuvent aider si on les utilise pour apprendre.', 'Eu acho que podem ajudar se os usarmos para aprender.', 'Penso che possano aiutare se li usiamo per imparare.', 'Ich glaube, sie können helfen, wenn wir sie zum Lernen benutzen.'], ['En mi opinión distraen mucho.', 'In my opinion, they are very distracting.', 'À mon avis, ils distraient beaucoup.', 'Na minha opinião, distraem muito.', 'Secondo me distraggono molto.', 'Meiner Meinung nach lenken sie sehr ab.']]],
    [['¿Por qué piensas eso?', 'Why do you think so?', 'Pourquoi penses-tu cela ?', 'Por que você pensa isso?', 'Perché la pensi così?', 'Warum denkst du das?'],
      [['Porque podemos buscar información rápido.', 'Because we can look up information quickly.', 'Parce qu\'on peut chercher des informations rapidement.', 'Porque podemos procurar informações rápido.', 'Perché possiamo cercare informazioni velocemente.', 'Weil wir schnell Informationen suchen können.'], ['Porque muchos estudiantes juegan en vez de estudiar.', 'Because many students play instead of studying.', 'Parce que beaucoup d\'élèves jouent au lieu d\'étudier.', 'Porque muitos alunos jogam em vez de estudar.', 'Perché molti studenti giocano invece di studiare.', 'Weil viele Schüler spielen, statt zu lernen.']]]]},
  {e: '✈️ Contar un viaje', nivel: 'B1', turnos: [
    [['¿Cuál fue tu mejor viaje?', 'What was your best trip?', 'Quel a été ton meilleur voyage ?', 'Qual foi a sua melhor viagem?', 'Qual è stato il tuo viaggio migliore?', 'Was war deine beste Reise?'],
      [['Fui a Cartagena con mi familia el año pasado.', 'I went to Cartagena with my family last year.', 'Je suis allée à Carthagène avec ma famille l\'année dernière.', 'Eu fui para Cartagena com a minha família no ano passado.', 'Sono andata a Cartagena con la mia famiglia l\'anno scorso.', 'Ich bin letztes Jahr mit meiner Familie nach Cartagena gefahren.'], ['Visité la Sierra Nevada y fue increíble.', 'I visited the Sierra Nevada and it was amazing.', 'J\'ai visité la Sierra Nevada et c\'était incroyable.', 'Eu visitei a Serra Nevada e foi incrível.', 'Ho visitato la Sierra Nevada ed è stato incredibile.', 'Ich habe die Sierra Nevada besucht und es war unglaublich.']]],
    [['¿Qué fue lo que más te gustó?', 'What did you like the most?', 'Qu\'est-ce qui t\'a le plus plu ?', 'Do que você mais gostou?', 'Cosa ti è piaciuto di più?', 'Was hat dir am besten gefallen?'],
      [['Lo que más me gustó fue el mar.', 'What I liked the most was the sea.', 'Ce qui m\'a le plus plu, c\'était la mer.', 'O que eu mais gostei foi o mar.', 'Quello che mi è piaciuto di più è stato il mare.', 'Am besten hat mir das Meer gefallen.'], ['Me encantó la comida típica.', 'I loved the typical food.', 'J\'ai adoré la cuisine typique.', 'Eu adorei a comida típica.', 'Ho adorato il cibo tipico.', 'Das typische Essen hat mir sehr gefallen.']]]]}
];
// escenas para conversar con el cerebro (Azure, Groq o Gemini), por nivel
const IDI_ESCENAS = {
  A1: ['Presentarte y hablar de tu familia', 'Hablar de tus colores y comidas favoritas', 'Describir tu casa y tu mascota'],
  A2: ['Pedir comida en un restaurante', 'Comprar ropa en una tienda', 'Preguntar cómo llegar a un lugar', 'Contar qué hiciste el fin de semana'],
  B1: ['Dar tu opinión sobre la tecnología en el colegio', 'Contar un viaje inolvidable', 'Planear un proyecto con un compañero', 'Hablar de tus metas para el futuro'],
  B2: ['Debatir ventajas y desventajas de las redes sociales', 'Entrevista para un intercambio estudiantil', 'Proponer soluciones al cambio climático'],
  C1: ['Analizar una noticia de actualidad', 'Defender una postura con argumentos y matices', 'Conversar sobre un libro o una película']
};
