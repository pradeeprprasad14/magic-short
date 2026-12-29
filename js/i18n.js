/* Magic Sorting Garden - Multi-Language Support (English, Hindi, Spanish, French) */
(function (GG) {
  const LANGUAGES = [
    { code: 'en', label: 'English',  flag: '🇬🇧', voiceLang: 'en-US', short: 'EN' },
    { code: 'hi', label: 'हिन्दी',    flag: '🇮🇳', voiceLang: 'hi-IN', short: 'HI' },
    { code: 'es', label: 'Español',  flag: '🇪🇸', voiceLang: 'es-ES', short: 'ES' },
    { code: 'fr', label: 'Français', flag: '🇫🇷', voiceLang: 'fr-FR', short: 'FR' }
  ];

  const UI = {
    en: {
      subtitle: 'Sort, learn & help Intellia 360 bloom the garden!',
      play: 'PLAY', playAgain: 'PLAY AGAIN', playLv: 'PLAY LV',
      levels: 'Levels', rewards: 'Rewards', chooseLevel: 'Choose a Level',
      progressRewards: 'Progress & Rewards', totalStars: 'Total Stars', levelsDone: 'Levels Done',
      badges: 'Badges', treasures: 'Treasures', gardenGrowth: 'Garden Growth',
      achievementBadges: 'Achievement Badges', gardenTreasures: 'Garden Treasures',
      settings: 'Settings', language: 'Language', languageSub: 'Text & voice language',
      music: 'Music', musicSub: 'Happy garden melody',
      sfx: 'Sound Effects', sfxSub: 'Chimes, pops & cheers',
      voice: 'Voice Guide', voiceSub: 'Read instructions aloud',
      voiceStyle: 'Voice Style', voiceStyleSub: 'Pick a clear voice',
      hear: 'Hear', labels: 'Item Names', labelsSub: 'Show names when grabbing items',
      shadows: 'High Graphics', shadowsSub: 'Soft shadows & sparkles',
      resetProgress: 'Reset Progress', done: 'Done',
      hudTip: 'Drag each item into the right basket — or tap an item, then tap a basket!',
      level: 'Level', baskets: 'baskets', items: 'items', locked: 'Locked',
      replay: 'Play Again', nextLevel: 'Next Level', grandFinale: 'Grand Finale',
      completeRibbon: 'Complete!', treasureUnlocked: 'Treasure Unlocked!',
      praise: ['Nice one!', 'You got it!', 'Way to go!', 'Awesome job, friend!', 'Well done!'],
      voicePreview: "Hey there! I'm your Intellia 360 buddy. Ready to sort the garden with me?",
      voiceOn: 'Voice guide is on!',
      wrongTpl: 'Almost! Try putting {item} in the {cat} basket',
      hintTpl: 'Hint for {item}: put it in the {cat} basket',
      completeMsgs: [
        'Good try! Play again for more stars!',
        'Super job! You sorted every item!',
        'PERFECT! Intellia 360 is doing happy hops!'
      ],
      completeSpeak: 'Hooray! Level complete! Great job sorting!'
    },
    hi: {
      subtitle: 'सही टोकरी में रखो, सीखो और बगीचे को सजाओ!',
      play: 'खेलें', playAgain: 'फिर खेलें', playLv: 'लेवल',
      levels: 'लेवल', rewards: 'इनाम', chooseLevel: 'लेवल चुनें',
      progressRewards: 'प्रगति और इनाम', totalStars: 'कुल तारे', levelsDone: 'पूर्ण लेवल',
      badges: 'बैज', treasures: 'खज़ाना', gardenGrowth: 'बगीचे की बढ़त',
      achievementBadges: 'उपलब्धि बैज', gardenTreasures: 'बगीचे के इनाम',
      settings: 'सेटिंग्स', language: 'भाषा', languageSub: 'टेक्स्ट और आवाज़ की भाषा',
      music: 'संगीत', musicSub: 'खुशनुमा बगीचे की धुन',
      sfx: 'ध्वनि प्रभाव', sfxSub: 'घंटी और तालियाँ',
      voice: 'आवाज़ गाइड', voiceSub: 'निर्देश बोलकर सुनाएँ',
      voiceStyle: 'आवाज़ चुनें', voiceStyleSub: 'साफ़ आवाज़ चुनें',
      hear: 'सुनें', labels: 'वस्तु के नाम', labelsSub: 'पकड़ते समय नाम दिखाएँ',
      shadows: 'हाई ग्राफ़िक्स', shadowsSub: 'सॉफ़्ट परछाई और चमक',
      resetProgress: 'रीसेट करें', done: 'हो गया',
      hudTip: 'हर वस्तु को सही टोकरी में खींचकर डालें — या टैप करके चुनें!',
      level: 'लेवल', baskets: 'टोकरियाँ', items: 'वस्तुएँ', locked: 'बंद',
      replay: 'फिर खेलें', nextLevel: 'अगला लेवल', grandFinale: 'महा फाइनल',
      completeRibbon: 'पूरा हुआ!', treasureUnlocked: 'नया इनाम मिला!',
      praise: ['शाबाश!', 'बहुत बढ़िया!', 'वाह कमाल कर दिया!', 'एकदम सही!', 'खूब अच्छा!'],
      voicePreview: 'नमस्ते दोस्त मैं इंटेलिया 360 हूँ चलो मिलकर बगीचे में चीज़ें सजाएँ!',
      voiceOn: 'आवाज़ गाइड चालू है!',
      wrongTpl: 'लगभग सही! {item} को {cat} की टोकरी में रखो',
      hintTpl: 'संकेत: {item} को {cat} की टोकरी में रखो',
      completeMsgs: [
        'अच्छी कोशिश! और तारों के लिए फिर खेलो!',
        'बहुत बढ़िया! तुमने सब सही रखा!',
        'शानदार! तीन पूरे तारे मिले!'
      ],
      completeSpeak: 'वाह बहुत बढ़िया यह लेवल पूरा हुआ!'
    },
    es: {
      subtitle: '¡Ordena, aprende y ayuda a Intellia 360 a florecer el jardín!',
      play: 'JUGAR', playAgain: 'JUGAR OTRA VEZ', playLv: 'NIVEL',
      levels: 'Niveles', rewards: 'Premios', chooseLevel: 'Elige un Nivel',
      progressRewards: 'Progreso y Premios', totalStars: 'Estrellas', levelsDone: 'Niveles Listos',
      badges: 'Insignias', treasures: 'Tesoros', gardenGrowth: 'Crecimiento del Jardín',
      achievementBadges: 'Insignias de Logro', gardenTreasures: 'Tesoros del Jardín',
      settings: 'Ajustes', language: 'Idioma', languageSub: 'Idioma de texto y voz',
      music: 'Música', musicSub: 'Melodía alegre del jardín',
      sfx: 'Efectos', sfxSub: 'Sonidos y aplausos',
      voice: 'Guía de Voz', voiceSub: 'Leer instrucciones en voz alta',
      voiceStyle: 'Tipo de Voz', voiceStyleSub: 'Elige una voz clara',
      hear: 'Oír', labels: 'Nombres', labelsSub: 'Mostrar nombre al tomar un objeto',
      shadows: 'Gráficos Altos', shadowsSub: 'Sombras suaves y brillos',
      resetProgress: 'Reiniciar', done: 'Listo',
      hudTip: 'Arrastra cada objeto a la cesta correcta — ¡o tócalo y luego toca la cesta!',
      level: 'Nivel', baskets: 'cestas', items: 'objetos', locked: 'Bloqueado',
      replay: 'Repetir', nextLevel: 'Siguiente Nivel', grandFinale: 'Gran Final',
      completeRibbon: '¡Completado!', treasureUnlocked: '¡Tesoro Desbloqueado!',
      praise: ['¡Muy bien!', '¡Genial!', '¡Lo lograste!', '¡Excelente amigo!', '¡Perfecto!'],
      voicePreview: 'Hola amigo soy tu compañero Intellia 360 vamos a ordenar el jardín juntos!',
      voiceOn: 'La voz está activada!',
      wrongTpl: 'Casi! Intenta poner {item} en la cesta de {cat}',
      hintTpl: 'Pista para {item}: va en la cesta de {cat}',
      completeMsgs: [
        '¡Buen intento! ¡Juega otra vez para más estrellas!',
        '¡Súper trabajo! ¡Ordenaste todo!',
        '¡PERFECTO! ¡Tres estrellas!'
      ],
      completeSpeak: 'Hurra nivel completado muy bien hecho!'
    },
    fr: {
      subtitle: 'Trie, apprends et aide Intellia 360 à faire fleurir le jardin !',
      play: 'JOUER', playAgain: 'REJOUER', playLv: 'NIVEAU',
      levels: 'Niveaux', rewards: 'Récompenses', chooseLevel: 'Choisis un Niveau',
      progressRewards: 'Progrès et Récompenses', totalStars: 'Étoiles', levelsDone: 'Niveaux Finis',
      badges: 'Badges', treasures: 'Trésors', gardenGrowth: 'Croissance du Jardin',
      achievementBadges: 'Badges de Réussite', gardenTreasures: 'Trésors du Jardin',
      settings: 'Réglages', language: 'Langue', languageSub: 'Langue du texte et de la voix',
      music: 'Musique', musicSub: 'Jolie mélodie du jardin',
      sfx: 'Effets Sonores', sfxSub: 'Carillons et bravos',
      voice: 'Guide Vocal', voiceSub: 'Lire les consignes à voix haute',
      voiceStyle: 'Voix', voiceStyleSub: 'Choisis une voix claire',
      hear: 'Écouter', labels: 'Noms', labelsSub: 'Afficher le nom des objets',
      shadows: 'Beaux Graphismes', shadowsSub: 'Ombres douces et étincelles',
      resetProgress: 'Réinitialiser', done: 'Terminé',
      hudTip: 'Glisse chaque objet dans le bon panier — ou touche l’objet puis le panier !',
      level: 'Niveau', baskets: 'paniers', items: 'objets', locked: 'Verrouillé',
      replay: 'Rejouer', nextLevel: 'Niveau Suivant', grandFinale: 'Grande Finale',
      completeRibbon: 'Terminé !', treasureUnlocked: 'Trésor Débloqué !',
      praise: ['Bravo !', 'Super !', 'Très bien !', 'Magnifique ami !', 'Parfait !'],
      voicePreview: "Bonjour ami je suis Intellia 360 prêt à trier le jardin avec toi!",
      voiceOn: 'La voix est activée !',
      wrongTpl: 'Presque ! Mets {item} dans le panier {cat}',
      hintTpl: 'Indice pour {item}: mets-le dans le panier {cat}',
      completeMsgs: [
        'Bon essai ! Rejoue pour plus d’étoiles !',
        'Super travail ! Tout est bien trié !',
        'PARFAIT ! Trois étoiles !'
      ],
      completeSpeak: 'Hourra niveau terminé bravo!'
    }
  };

  const CATEGORIES = {
    fruits:     { hi: 'फल',           es: 'Frutas',       fr: 'Fruits' },
    vegetables: { hi: 'सब्ज़ियाँ',      es: 'Verduras',     fr: 'Légumes' },
    animals:    { hi: 'जानवर',        es: 'Animales',     fr: 'Animaux' },
    birds:      { hi: 'पक्षी',         es: 'Aves',         fr: 'Oiseaux' },
    flowers:    { hi: 'फूल',          es: 'Flores',       fr: 'Fleurs' },
    trees:      { hi: 'पेड़',          es: 'Árboles',      fr: 'Arbres' },
    land_a:     { hi: 'ज़मीन',         es: 'Tierra',       fr: 'Terre' },
    water_a:    { hi: 'पानी',         es: 'Agua',         fr: 'Eau' },
    living:     { hi: 'जीवित',        es: 'Seres Vivos',  fr: 'Vivant' },
    non_living: { hi: 'निर्जीव',       es: 'No Vivos',     fr: 'Non-Vivant' },
    healthy:    { hi: 'सेहतमंद',       es: 'Sano',         fr: 'Sain' },
    junk:       { hi: 'जंक फूड',      es: 'Chatarra',     fr: 'Gourmandise' },
    domestic:   { hi: 'पालतू',        es: 'Domésticos',   fr: 'Domestiques' },
    wild:       { hi: 'जंगली',        es: 'Salvajes',     fr: 'Sauvages' },
    circle:     { hi: 'गोल',          es: 'Círculo',      fr: 'Cercle' },
    square:     { hi: 'चौकोर',        es: 'Cuadrado',     fr: 'Carré' },
    triangle:   { hi: 'त्रिकोण',       es: 'Triángulo',    fr: 'Triangle' },
    red:        { hi: 'लाल',          es: 'Rojo',         fr: 'Rouge' },
    blue:       { hi: 'नीला',         es: 'Azul',         fr: 'Bleu' },
    yellow:     { hi: 'पीला',         es: 'Amarillo',     fr: 'Jaune' },
    v_land:     { hi: 'ज़मीन',         es: 'Tierra',       fr: 'Terre' },
    v_water:    { hi: 'पानी',         es: 'Agua',         fr: 'Eau' },
    v_air:      { hi: 'हवा',          es: 'Aire',         fr: 'Air' },
    f_animals:  { hi: 'खेत के जानवर', es: 'Animales',     fr: 'Animaux' },
    f_crops:    { hi: 'फसलें',        es: 'Cultivos',     fr: 'Récoltes' },
    f_tools:    { hi: 'औज़ार',        es: 'Herramientas', fr: 'Outils' },
    natural:    { hi: 'प्राकृतिक',     es: 'Natural',      fr: 'Naturel' },
    man_made:   { hi: 'मानव निर्मित',  es: 'Artificial',   fr: 'Fabriqué' },
    day:        { hi: 'दिन',          es: 'Día',          fr: 'Jour' },
    night:      { hi: 'रात',          es: 'Noche',        fr: 'Nuit' },
    recycle:    { hi: 'रीसायकल',      es: 'Reciclar',     fr: 'Recycler' },
    compost:    { hi: 'खाद',          es: 'Composta',     fr: 'Compost' },
    trash:      { hi: 'कचरा',         es: 'Basura',       fr: 'Déchets' },
    gm_food:    { hi: 'खाना',         es: 'Comida',       fr: 'Nourriture' },
    gm_animals: { hi: 'जानवर',        es: 'Animales',     fr: 'Animaux' },
    gm_vehicles:{ hi: 'वाहन',         es: 'Vehículos',    fr: 'Véhicules' },
    gm_recycle: { hi: 'रीसायकल',      es: 'Reciclar',     fr: 'Recycler' }
  };

  const LEVELS_TR = {
    1: {
      hi: ['फल और सब्ज़ियाँ', 'मीठे फल को फल की टोकरी में और सब्ज़ियों को सब्ज़ियों की टोकरी में रखें'],
      es: ['Frutas y Verduras', 'Pon las frutas dulces en Frutas y las verduras en Verduras'],
      fr: ['Fruits et Légumes', 'Mets les fruits sucrés dans Fruits et les légumes dans Légumes']
    },
    2: {
      hi: ['जानवर और पक्षी', 'पक्षियों के पंख और चोंच होते हैं जानवर और पक्षी अलग करें'],
      es: ['Animales y Aves', 'Las aves tienen alas y pico ordena los animales y las aves'],
      fr: ['Animaux et Oiseaux', 'Les oiseaux ont des ailes et un bec trie les animaux et les oiseaux']
    },
    3: {
      hi: ['फूल और पेड़', 'सुंदर फूल फूलों में और ऊँचे पेड़ पेड़ों की टोकरी में रखें'],
      es: ['Flores y Árboles', 'Pon las flores bonitas en Flores y los árboles altos en Árboles'],
      fr: ['Fleurs et Arbres', 'Mets les jolies fleurs dans Fleurs et les grands arbres dans Arbres']
    },
    4: {
      hi: ['ज़मीन और पानी के जानवर', 'ज़मीन पर चलने वाले और पानी में तैरने वाले जानवर अलग करें'],
      es: ['Animales de Tierra y Agua', 'Ordena los que caminan en tierra y los que nadan en el agua'],
      fr: ['Animaux de Terre et d’Eau', 'Trie les animaux qui marchent sur terre et ceux qui nagent']
    },
    5: {
      hi: ['जीवित और निर्जीव', 'जीवित चीज़ें बढ़ती हैं जीवित और निर्जीव अलग करें'],
      es: ['Seres Vivos y No Vivos', 'Los seres vivos crecen y necesitan comida ordénalos'],
      fr: ['Vivant et Non-Vivant', 'Les êtres vivants grandissent trie vivant et non vivant']
    },
    6: {
      hi: ['सेहतमंद और जंक फूड', 'सेहतमंद खाना ताक़त देता है दोनों को सही टोकरी में रखें'],
      es: ['Comida Sana y Chatarra', 'La comida sana te hace fuerte ordénalas'],
      fr: ['Aliments Sains et Gourmandises', 'Les aliments sains rendent fort trie les deux paniers']
    },
    7: {
      hi: ['पालतू और जंगली जानवर', 'पालतू जानवर हमारे साथ रहते हैं और जंगली जंगल में'],
      es: ['Domésticos y Salvajes', 'Los domésticos viven con personas y los salvajes en la naturaleza'],
      fr: ['Domestiques et Sauvages', 'Les domestiques vivent avec nous et les sauvages dans la nature']
    },
    8: {
      hi: ['आकार छँटाई', 'गोल चौकोर और त्रिकोण आकार अलग करें'],
      es: ['Ordena las Formas', 'Clasifica círculos cuadrados y triángulos'],
      fr: ['Tri des Formes', 'Trie les cercles les carrés et les triangles']
    },
    9: {
      hi: ['रंग छँटाई', 'हर चीज़ को लाल नीली या पीली टोकरी में रखें'],
      es: ['Ordena los Colores', 'Combina cada objeto con rojo azul o amarillo'],
      fr: ['Tri des Couleurs', 'Associe chaque objet au rouge bleu ou jaune']
    },
    10: {
      hi: ['ज़मीन पानी और हवा के वाहन', 'हर वाहन कहाँ चलता है सही टोकरी में डालें'],
      es: ['Vehículos de Tierra Agua y Aire', '¿Por dónde viaja cada vehículo? Ordénalos'],
      fr: ['Véhicules Terre Eau Air', 'Où voyage chaque véhicule ? Trie-les']
    },
    11: {
      hi: ['खेत की वस्तुएँ', 'खेत के जानवर फसलें और औज़ार अलग करें'],
      es: ['Objetos de la Granja', 'Ordena animales cultivos y herramientas de la granja'],
      fr: ['Objets de la Ferme', 'Trie les animaux les récoltes et les outils de la ferme']
    },
    12: {
      hi: ['प्राकृतिक और मानव निर्मित', 'प्रकृति से बनी चीज़ें और इंसान की बनाई चीज़ें अलग करें'],
      es: ['Natural y Artificial', '¿Lo hizo la naturaleza o las personas? Ordénalos'],
      fr: ['Naturel et Fabriqué', 'Créé par la nature ou par les humains ? Trie-les']
    },
    13: {
      hi: ['दिन और रात की चीज़ें', 'चमकते दिन और रात की चीज़ें अलग करें'],
      es: ['Día y Noche', 'Ordena los objetos del día y los de la noche'],
      fr: ['Jour et Nuit', 'Trie les objets du jour et ceux de la nuit']
    },
    14: {
      hi: ['कचरा और रीसाइक्लिंग', 'पृथ्वी साफ़ रखें रीसायकल खाद और कचरा अलग करें'],
      es: ['Residuos y Reciclaje', 'Cuida la Tierra ordena reciclar composta y basura'],
      fr: ['Déchets et Recyclage', 'Garde la Terre propre trie recycler compost et déchets']
    },
    15: {
      hi: ['महा चुनौती', 'आख़िरी खेल खाना जानवर वाहन और रीसायकल अलग करें'],
      es: ['Gran Desafío Final', 'Reto final ordena comida animales vehículos y reciclaje'],
      fr: ['Grand Défi Final', 'Défi final trie nourriture animaux véhicules et recyclage']
    }
  };

  const ITEMS_TR = {
    apple: { hi: 'सेब', es: 'Manzana', fr: 'Pomme' },
    banana: { hi: 'केला', es: 'Plátano', fr: 'Banane' },
    orange: { hi: 'संतरा', es: 'Naranja', fr: 'Orange' },
    strawberry: { hi: 'स्ट्रॉबेरी', es: 'Fresa', fr: 'Fraise' },
    carrot: { hi: 'गाजर', es: 'Zanahoria', fr: 'Carotte' },
    broccoli: { hi: 'ब्रॉकली', es: 'Brócoli', fr: 'Brocoli' },
    corn: { hi: 'मक्का', es: 'Maíz', fr: 'Maïs' },
    eggplant: { hi: 'बैंगन', es: 'Berenjena', fr: 'Aubergine' },
    lemon: { hi: 'नींबू', es: 'Limón', fr: 'Citron' },
    dog: { hi: 'कुत्ता', es: 'Perro', fr: 'Chien' },
    cat: { hi: 'बिल्ली', es: 'Gato', fr: 'Chat' },
    bear: { hi: 'भालू', es: 'Oso', fr: 'Ours' },
    elephant: { hi: 'हाथी', es: 'Elefante', fr: 'Éléphant' },
    lion: { hi: 'शेर', es: 'León', fr: 'Lion' },
    giraffe: { hi: 'जिराफ़', es: 'Jirafa', fr: 'Girafe' },
    cow: { hi: 'गाय', es: 'Vaca', fr: 'Vache' },
    sheep: { hi: 'भेड़', es: 'Oveja', fr: 'Mouton' },
    pig: { hi: 'सूअर', es: 'Cerdo', fr: 'Cochon' },
    monkey: { hi: 'बंदर', es: 'Mono', fr: 'Singe' },
    frog: { hi: 'मेंढक', es: 'Rana', fr: 'Grenouille' },
    duck: { hi: 'बत्तख', es: 'Pato', fr: 'Canard' },
    owl: { hi: 'उल्लू', es: 'Búho', fr: 'Hibou' },
    parrot: { hi: 'तोता', es: 'Loro', fr: 'Perroquet' },
    chicken: { hi: 'मुर्गी', es: 'Gallina', fr: 'Poule' },
    bee: { hi: 'मधुमक्खी', es: 'Abeja', fr: 'Abeille' },
    fish: { hi: 'मछली', es: 'Pez', fr: 'Poisson' },
    whale: { hi: 'व्हेल', es: 'Ballena', fr: 'Baleine' },
    octopus: { hi: 'ऑक्टोपस', es: 'Pulpo', fr: 'Pieuvre' },
    crab: { hi: 'केकड़ा', es: 'Cangrejo', fr: 'Crabe' },
    sunflower: { hi: 'सूरजमुखी', es: 'Girasol', fr: 'Tournesol' },
    tulip: { hi: 'ट्यूलिप', es: 'Tulipán', fr: 'Tulipe' },
    rose: { hi: 'गुलाब', es: 'Rosa', fr: 'Rose' },
    daisy: { hi: 'डेज़ी', es: 'Margarita', fr: 'Marguerite' },
    pine_tree: { hi: 'देवदार पेड़', es: 'Pino', fr: 'Sapin' },
    oak_tree: { hi: 'ओक पेड़', es: 'Roble', fr: 'Chêne' },
    palm_tree: { hi: 'ताड़ पेड़', es: 'Palmera', fr: 'Palmier' },
    apple_tree: { hi: 'सेब का पेड़', es: 'Manzano', fr: 'Pommier' },
    rock: { hi: 'पत्थर', es: 'Roca', fr: 'Rocher' },
    leaf: { hi: 'पत्ता', es: 'Hoja', fr: 'Feuille' },
    shell: { hi: 'सीप', es: 'Concha', fr: 'Coquillage' },
    mushroom: { hi: 'मशरूम', es: 'Hongo', fr: 'Champignon' },
    ball: { hi: 'गेंद', es: 'Pelota', fr: 'Ballon' },
    toy_block: { hi: 'खिलौना ब्लॉक', es: 'Bloque', fr: 'Cube' },
    cup: { hi: 'कप', es: 'Taza', fr: 'Tasse' },
    milk: { hi: 'दूध', es: 'Leche', fr: 'Lait' },
    donut: { hi: 'डोनट', es: 'Dona', fr: 'Beignet' },
    cupcake: { hi: 'कपकेक', es: 'Cupcake', fr: 'Cupcake' },
    fries: { hi: 'फ्राइज़', es: 'Papas fritas', fr: 'Frites' },
    lollipop: { hi: 'लॉलीपॉप', es: 'Paleta', fr: 'Sucette' },
    circle_disc: { hi: 'गोल डिस्क', es: 'Disco', fr: 'Disque' },
    cube_block: { hi: 'घन ब्लॉक', es: 'Cubo', fr: 'Cube' },
    gift_box: { hi: 'उपहार डिब्बा', es: 'Regalo', fr: 'Cadeau' },
    dice: { hi: 'पासा', es: 'Dado', fr: 'Dé' },
    pyramid: { hi: 'पिरामिड', es: 'Pirámide', fr: 'Pyramide' },
    party_hat: { hi: 'पार्टी टोपी', es: 'Gorro', fr: 'Chapeau' },
    pizza_slice: { hi: 'पिज़्ज़ा', es: 'Pizza', fr: 'Pizza' },
    heart_red: { hi: 'लाल दिल', es: 'Corazón', fr: 'Cœur' },
    blue_balloon: { hi: 'नीला गुब्बारा', es: 'Globo azul', fr: 'Ballon bleu' },
    blue_gem: { hi: 'नीला रत्न', es: 'Gema azul', fr: 'Gemme bleue' },
    star_gold: { hi: 'पीला तारा', es: 'Estrella', fr: 'Étoile' },
    car: { hi: 'कार', es: 'Coche', fr: 'Voiture' },
    bus: { hi: 'बस', es: 'Autobús', fr: 'Bus' },
    train: { hi: 'ट्रेन', es: 'Tren', fr: 'Train' },
    boat: { hi: 'नाव', es: 'Barco', fr: 'Bateau' },
    submarine: { hi: 'पनडुब्बी', es: 'Submarino', fr: 'Sous-marin' },
    ship: { hi: 'जहाज़', es: 'Buque', fr: 'Navire' },
    airplane: { hi: 'हवाई जहाज़', es: 'Avión', fr: 'Avion' },
    helicopter: { hi: 'हेलीकॉप्टर', es: 'Helicóptero', fr: 'Hélicoptère' },
    hot_air_balloon: { hi: 'गुब्बारा', es: 'Globo', fr: 'Montgolfière' },
    pumpkin: { hi: 'कद्दू', es: 'Calabaza', fr: 'Citrouille' },
    wheat: { hi: 'गेहूँ', es: 'Trigo', fr: 'Blé' },
    tractor: { hi: 'ट्रैक्टर', es: 'Tractor', fr: 'Tracteur' },
    watering_can: { hi: 'फव्वारा डिब्बा', es: 'Regadera', fr: 'Arrosoir' },
    bucket: { hi: 'बाल्टी', es: 'Cubeta', fr: 'Seau' },
    chair: { hi: 'कुर्सी', es: 'Silla', fr: 'Chaise' },
    book: { hi: 'किताब', es: 'Libro', fr: 'Livre' },
    robot: { hi: 'रोबोट', es: 'Robot', fr: 'Robot' },
    sun: { hi: 'सूरज', es: 'Sol', fr: 'Soleil' },
    rainbow: { hi: 'इंद्रधनुष', es: 'Arcoíris', fr: 'Arc-en-ciel' },
    sunglasses: { hi: 'धूप चश्मा', es: 'Gafas', fr: 'Lunettes' },
    kite: { hi: 'पतंग', es: 'Cometa', fr: 'Cerf-volant' },
    moon: { hi: 'चाँद', es: 'Luna', fr: 'Lune' },
    lantern: { hi: 'लालटेन', es: 'Farol', fr: 'Lanterne' },
    pillow: { hi: 'तकिया', es: 'Almohada', fr: 'Oreiller' },
    plastic_bottle: { hi: 'बोतल', es: 'Botella', fr: 'Bouteille' },
    soda_can: { hi: 'कैन', es: 'Lata', fr: 'Canette' },
    cardboard_box: { hi: 'कार्डबोर्ड', es: 'Caja', fr: 'Carton' },
    apple_core: { hi: 'सेब का टुकड़ा', es: 'Corazón manzana', fr: 'Trognon' },
    banana_peel: { hi: 'केले का छिलका', es: 'Cáscara', fr: 'Peau banane' },
    candy_wrapper: { hi: 'रैपर', es: 'Envoltura', fr: 'Emballage' },
    broken_cup: { hi: 'कप', es: 'Vaso', fr: 'Gobelet' },
    old_sponge: { hi: 'स्पंज', es: 'Esponja', fr: 'Éponge' }
  };

  function getLang() {
    const code = GG.Progress ? GG.Progress.getSettings().language : 'en';
    return UI[code] ? code : 'en';
  }

  function getLangMeta(code) {
    const c = code || getLang();
    return LANGUAGES.find((l) => l.code === c) || LANGUAGES[0];
  }

  function setLang(code) {
    const safe = UI[code] ? code : 'en';
    if (GG.Progress) GG.Progress.updateSettings({ language: safe });
    document.documentElement.lang = safe;
    return safe;
  }

  function t(key) {
    const lang = getLang();
    return (UI[lang] && UI[lang][key] !== undefined) ? UI[lang][key] : UI.en[key];
  }

  function categoryLabel(cat) {
    if (!cat) return '';
    const lang = getLang();
    if (lang === 'en') return cat.label;
    return (CATEGORIES[cat.id] && CATEGORIES[cat.id][lang]) || cat.label;
  }

  function levelTitle(lv) {
    if (!lv) return '';
    const lang = getLang();
    if (lang === 'en') return lv.title;
    return (LEVELS_TR[lv.id] && LEVELS_TR[lv.id][lang] && LEVELS_TR[lv.id][lang][0]) || lv.title;
  }

  function levelInstruction(lv) {
    if (!lv) return '';
    const lang = getLang();
    if (lang === 'en') return lv.instruction;
    return (LEVELS_TR[lv.id] && LEVELS_TR[lv.id][lang] && LEVELS_TR[lv.id][lang][1]) || lv.instruction;
  }

  function itemName(item) {
    if (!item) return '';
    const lang = getLang();
    if (lang === 'en') return item.name;
    return (ITEMS_TR[item.model] && ITEMS_TR[item.model][lang]) || item.name;
  }

  function findCategoryObj(item, levelDef) {
    const lv = levelDef || (item && GG.LEVELS && GG.LEVELS.find((l) => l.categories.some((c) => c.id === item.category)));
    return lv ? lv.categories.find((c) => c.id === item.category) : null;
  }

  function wrongMsg(item, levelDef) {
    const lang = getLang();
    if (lang === 'en' && item.hint) return `Almost! ${item.hint}`;
    const cat = findCategoryObj(item, levelDef);
    const tpl = t('wrongTpl');
    return tpl.replace('{item}', itemName(item)).replace('{cat}', categoryLabel(cat));
  }

  function hintMsg(item, levelDef) {
    const lang = getLang();
    if (lang === 'en' && item.hint) return `Here's a clue for the ${item.name}! ${item.hint}`;
    const cat = findCategoryObj(item, levelDef);
    const tpl = t('hintTpl');
    return tpl.replace('{item}', itemName(item)).replace('{cat}', categoryLabel(cat));
  }

  function praise() {
    const list = t('praise') || UI.en.praise;
    return list[Math.floor(Math.random() * list.length)];
  }

  GG.I18n = {
    LANGUAGES,
    getLang,
    getLangMeta,
    setLang,
    t,
    categoryLabel,
    levelTitle,
    levelInstruction,
    itemName,
    wrongMsg,
    hintMsg,
    praise
  };
})(window.GardenGame = window.GardenGame || {});
