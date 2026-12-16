import { ExtractedLesson } from '../types/exam.js';

export interface LessonExtractionParams {
  text?: string;
  fileName?: string;
  subject?: string;
  grade?: string;
}

/**
 * Standard Curated Lesson Banks for school boards (CBSE, SSC, ICSE)
 * Provides authentic, syllabus-aligned lessons when a textbook file or outline is uploaded.
 */
const SUBJECT_LESSON_BANKS: Record<string, Omit<ExtractedLesson, 'id' | 'selected'>[]> = {
  marathi: [
    {
      lessonNumber: 1,
      title: 'जय जय हे भारत देशा (गीत)',
      unitName: 'विभाग १: गद्य व पद्य',
      summary: 'मातृभूमीचे थोरपण आणि देशभक्तीपर मूल्यांचे ओजस्वी चित्रण करणारी राष्ट्रभक्तीपर कविता.',
      topics: ['राष्ट्रभक्तीची भावना', 'मातृभूमीचा गौरव', 'काव्यसौंदर्य व भावार्थ', 'रसग्रहण'],
      keyConcepts: ['देशभक्ती', 'काव्यसौंदर्य', 'मातृभूमी', 'स्वाभिमान'],
      estimatedMarks: 6,
    },
    {
      lessonNumber: 2,
      title: 'बोलतो मराठी (डॉ. नीलिमा गुंडी)',
      unitName: 'विभाग १: गद्य विभाग',
      summary: 'मराठी भाषेची समृद्धी, वाक्प्रचार, म्हणी आणि भाषिक सूक्ष्म बारकाव्यांचे रंजक विश्लेषण.',
      topics: ['मराठी भाषेचे वैभव', 'वाक्प्रचारांचे अर्थ', 'भाषेतील गमतीजमती', 'योग्य शब्दयोजना'],
      keyConcepts: ['वाक्प्रचार', 'शब्दसंपत्ती', 'भाषिक सौंदर्य', 'अचूक अर्थ'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 3,
      title: 'आजी : कुटुंबाचं आगळ (महेंद्र कदम)',
      unitName: 'विभाग १: गद्य विभाग',
      summary: 'ग्रामीण संस्कृती, एकत्र कुटुंब पद्धती आणि कुटुंबाचे भक्कम संरक्षण करणाऱ्या आजीचे संवेदनशील रेखाटन.',
      topics: ['ग्रामीण जीवनशैली', 'एकत्र कुटुंब व्यवस्था', 'आजीचे व्यक्तिमत्त्व', 'संस्कृती व मूल्ये'],
      keyConcepts: ['कुटुंबव्यवस्था', 'आगळ (आधार)', 'संस्कार', 'ग्रामीण समाज'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 4,
      title: 'उत्तम लक्षण (संत रामदास)',
      unitName: 'विभाग २: प्राचीन काव्य',
      summary: 'आदर्श माणसाची लक्षणे, सामाजिक आचारविचार आणि मानवी मूल्यांचे विवेचन करणारे श्लोक.',
      topics: ['आदर्श आचरण', 'सत्संगतीचे महत्त्व', 'अपकीर्ती टाळणे', 'संत साहित्याचा संदेश'],
      keyConcepts: ['उत्तम लक्षणे', 'सत्कीर्ती', 'दासबोध विचार', 'नैतिक मूल्ये'],
      estimatedMarks: 7,
    },
    {
      lessonNumber: 5,
      title: 'वसंतहृदय चैत्र (दुर्गा भागवत)',
      unitName: 'विभाग १: गद्य विभाग',
      summary: 'चैत्र महिन्यातील निसर्गाचे बदल, वृक्षलतांचे बहरणे आणि निसर्गसौंदर्याचे लालित्यपूर्ण ललित दर्शन.',
      topics: ['ऋतुचक्र व चैत्र महिना', 'निसर्गातील बदल', 'वृक्ष व फुलांचे वर्णन', 'ललित गद्य शैली'],
      keyConcepts: ['निसर्गसौंदर्य', 'चैत्रपालवी', 'ललित शैली', 'ऋतुवर्णन'],
      estimatedMarks: 6,
    },
    {
      lessonNumber: 6,
      title: 'बालसाहित्यिका गिरिजा कीर (स्थूलवाचन)',
      unitName: 'विभाग ३: स्थूलवाचन',
      summary: 'प्रसिद्ध बालसाहित्यिका गिरिजा कीर यांच्या साहित्यनिर्मितीची वैशिष्ट्ये आणि बालमनाचे विश्व.',
      topics: ['बालसाहित्याची वैशिष्ट्ये', 'नाटिका व चरित्रे', 'समाजप्रबोधन', 'मुक्तोत्तरी विचार'],
      keyConcepts: ['बालसाहित्य', 'चरित्रलेखन', 'कथाविश्व', 'संवेदनशीलता'],
      estimatedMarks: 6,
    },
    {
      lessonNumber: 7,
      title: 'व्याकरण व भाषाभ्यास (समास, अलंकार, वाक्प्रचार)',
      unitName: 'विभाग ४: व्याकरण घटक',
      summary: 'इयत्ता १० वी राज्य मंडळाच्या अभ्यासक्रमानुसार आवश्यक व्याकरण व शब्दसंपत्तीचे आकलन.',
      topics: ['समास (कर्मधारय, द्विगु, द्वंद्व)', 'अलंकार (रूपक, व्यतिरेक)', 'वाक्प्रचार व म्हणी', 'शब्दसिद्धी व लेखननियम'],
      keyConcepts: ['समास विग्रह', 'अलंकार ओळख', 'वाक्यात उपयोग', 'शुद्धलेखन'],
      estimatedMarks: 10,
    },
    {
      lessonNumber: 8,
      title: 'उपयोजित लेखन (पत्रलेखन, सारांश, जाहिरात व निबंध)',
      unitName: 'विभाग ५: उपयोजित लेखन',
      summary: 'विद्यार्थ्यांच्या अभिव्यक्ती व व्यावहारिक लेखनकौशल्याचा विकास करणारे कृतिपत्रिका विभाग.',
      topics: ['औपचारिक व अनौपचारिक पत्र', 'गद्य परिच्छेदाचे सारांश लेखन', 'आकर्षक जाहिरात लेखन', 'प्रसंगलेखन व आत्मकथन'],
      keyConcepts: ['पत्र प्रारूप', 'एक-तृतीयांश सारांश', 'जाहिरात तंत्र', 'कल्पनाविस्तार'],
      estimatedMarks: 12,
    },
  ],

  hindi: [
    {
      lessonNumber: 1,
      title: 'साखी (कबीरदास)',
      unitName: 'इकाई १: पद्य खंड (काव्य)',
      summary: 'कबीरदास जी के नीतिपरक दोहे, गुरु महिमा, अहंकार का त्याग और ईश्वर की सर्वव्यापकता.',
      topics: ['कबीर की साखियों का भावार्थ', 'अहंकार मुक्ति', 'गुरु की महत्ता', 'काव्य सौंदर्य व शिल्प'],
      keyConcepts: ['सधुक्कड़ी भाषा', 'आंतरिक शुद्धि', 'गुरु-शिष्य परंपरा', 'नीतिपरक सीख'],
      estimatedMarks: 7,
    },
    {
      lessonNumber: 2,
      title: 'बड़े भाई साहब (प्रेमचंद)',
      unitName: 'इकाई २: गद्य खंड (कथा)',
      summary: 'शिक्षा प्रणाली पर व्यंग्य, पारिवारिक कर्तव्य, बड़प्पन की गरिमा और बाल मनोविज्ञान का मार्मिक चित्रण.',
      topics: ['बड़े भाई साहब का चरित्र-चित्रण', 'रटंत शिक्षा प्रणाली की आलोचना', 'अनुभव बनाम किताबी ज्ञान', 'भ्रातृ-स्नेह'],
      keyConcepts: ['अनुभव का महत्व', 'बाल मनोविज्ञान', 'संवाद शैली', 'शिक्षा नीति व्यंग्य'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 3,
      title: 'डायरी का एक पन्ना (सीताराम सेकसरिया)',
      unitName: 'इकाई २: गद्य खंड (ऐतिहासिक संस्मरण)',
      summary: '२६ जनवरी १९३१ के कोलकाता में मनाए गए स्वतंत्रता दिवस का जीवंत आँखों देखा वर्णन.',
      topics: ['स्वतंत्रता आंदोलन में जनता की भागीदारी', 'महिलाओं का अप्रतिम योगदान', 'अंग्रेजी दमन चक्र', 'देशभक्ति की लौ'],
      keyConcepts: ['ऐतिहासिक दस्तावेज', 'स्वाधीनता संग्राम', 'जन-आंदोलन', 'देशभक्ति'],
      estimatedMarks: 6,
    },
    {
      lessonNumber: 4,
      title: 'पद (मीराबाई)',
      unitName: 'इकाई १: पद्य खंड (भक्ति काव्य)',
      summary: 'भगवान श्रीकृष्ण के प्रति अनन्य प्रेम, विरह वेदना और लौकिक बंधनों से मुक्ति का भक्ति संगीत.',
      topics: ['मीरा की अनन्य कृष्ण भक्ति', 'प्रेम की पीर और समर्पण भाव', 'राजस्थानी मिश्रित ब्रजभाषा', 'भक्ति रस विवेचन'],
      keyConcepts: ['अनन्य भक्ति', 'गिरधर गोपाल', 'माधुर्य भाव', 'भक्ति रस'],
      estimatedMarks: 7,
    },
    {
      lessonNumber: 5,
      title: 'तताँरा-वामीरो कथा (लीलाधर मंडलोई)',
      unitName: 'इकाई २: गद्य खंड (अंडमान लोककथा)',
      summary: 'अंडमान-निकोबार द्वीप समूह की रूढ़िवादिता को तोड़ने वाले निस्वार्थ प्रेम और बलिदान की लोककथा.',
      topics: ['तताँरा और वामीरो का त्याग', 'समाज की रूढ़ियों का विरोध', 'निकोबार द्वीप का प्राकृतिक परिवेश', 'बलिदान की महत्ता'],
      keyConcepts: ['रूढ़ि-भंग', 'लोककथा', 'निस्वार्थ प्रेम', 'सामाजिक समरसता'],
      estimatedMarks: 7,
    },
    {
      lessonNumber: 6,
      title: 'व्याकरण (समास, पदबंध, वाक्य, मुहावरे)',
      unitName: 'इकाई ३: व्यावहारिक व्याकरण',
      summary: 'बोर्ड परीक्षा के अनिवार्य व्याकरण नियमों का सुव्यवस्थित प्रयोग और अभ्यास.',
      topics: ['पदबंध के पाँच भेद', 'रचना के आधार पर वाक्य रूपांतरण', 'समास (तत्पुरुष, कर्मधारय, बहुव्रीहि)', 'मुहावरों का वाक्य प्रयोग'],
      keyConcepts: ['पदबंध पहचान', 'सरल/संयुक्त/मिश्र वाक्य', 'विग्रह', 'लाक्षणिक अर्थ'],
      estimatedMarks: 10,
    },
    {
      lessonNumber: 7,
      title: 'रचनात्मक लेखन (अनुच्छेद, पत्र, विज्ञापन, ई-मेल)',
      unitName: 'इकाई ४: रचनात्मक लेखन',
      summary: 'विद्यार्थियों की रचनात्मक व व्यावहारिक लेखन क्षमताओं का मूल्यांकन.',
      topics: ['समसामयिक विषयों पर अनुच्छेद लेखन', 'औपचारिक व शिकायती पत्र', 'उत्पाद व सामाजिक विज्ञापन', 'लघुकथा व संदेश लेखन'],
      keyConcepts: ['प्रारूप संरचना', 'भाषा प्रवाह', 'मौलिक विचार', 'प्रभावशाली प्रस्तुति'],
      estimatedMarks: 12,
    },
  ],

  science: [
    {
      lessonNumber: 1,
      title: 'Chemical Reactions and Equations',
      unitName: 'Unit 1: Chemical Substances - Nature and Behaviour',
      summary: 'Writing balanced chemical equations, understanding reaction types, and effects of oxidation in daily life.',
      topics: ['Types of chemical reactions: Combination, Decomposition, Displacement, Double Displacement', 'Balancing chemical equations', 'Oxidation and reduction (Redox)', 'Corrosion and rancidity mechanisms'],
      keyConcepts: ['Conservation of mass', 'Precipitation reaction', 'Exothermic & endothermic', 'Oxidizing agents'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 2,
      title: 'Acids, Bases and Salts',
      unitName: 'Unit 1: Chemical Substances - Nature and Behaviour',
      summary: 'Properties of acids and bases, pH scale importance, and manufacturing of industrial chemical salts.',
      topics: ['Chemical properties of acids and bases with metals & carbonates', 'pH scale and its importance in soil, digestion & tooth decay', 'Preparation of Bleaching Powder, Baking Soda, Washing Soda, Plaster of Paris', 'Water of crystallization and salts'],
      keyConcepts: ['Neutralization reaction', 'Hydrogen ion concentration', 'pH indicators', 'Chlor-alkali process'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 3,
      title: 'Metals and Non-Metals',
      unitName: 'Unit 1: Chemical Substances - Nature and Behaviour',
      summary: 'Physical and chemical properties, reactivity series, metallurgical extraction, and corrosion prevention.',
      topics: ['Physical properties and anomalous behaviors of metals/non-metals', 'Reactivity series and metal reaction with water, air, acids', 'Ionic compounds: Formation, lattice structure, and properties', 'Extraction of metals from ores (Roasting, Calcination, Refining)', 'Alloys and prevention of corrosion'],
      keyConcepts: ['Reactivity series', 'Ionic bonding', 'Thermite process', 'Galvanization'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 4,
      title: 'Life Processes (Nutrition, Respiration, Transport & Excretion)',
      unitName: 'Unit 2: World of Living',
      summary: 'Essential biological mechanisms maintaining life: autotrophic/heterotrophic nutrition, cellular respiration, and circulation.',
      topics: ['Autotrophic photosynthesis and stomatal regulation', 'Human digestive system and enzymatic breakdown', 'Aerobic vs anaerobic cellular respiration and ATP yield', 'Double circulation in human heart and blood pressure', 'Human excretory system and nephron filtration mechanism'],
      keyConcepts: ['Nephron functioning', 'Double circulation', 'ATP synthesis', 'Xylem & Phloem transport'],
      estimatedMarks: 10,
    },
    {
      lessonNumber: 5,
      title: 'Control and Coordination',
      unitName: 'Unit 2: World of Living',
      summary: 'Nervous system architecture, reflex arcs, plant tropisms, and endocrine hormonal control.',
      topics: ['Neuron structure, synapse transmission, and reflex action', 'Central nervous system: Brain lobes and spinal cord', 'Plant movements: Tropic and nastic movements', 'Major human endocrine glands and hormonal regulation'],
      keyConcepts: ['Synapse transmission', 'Reflex arc', 'Auxin & Gibberellin', 'Insulin & Thyroxine feedback'],
      estimatedMarks: 7,
    },
    {
      lessonNumber: 6,
      title: 'Light - Reflection and Refraction',
      unitName: 'Unit 3: Natural Phenomena',
      summary: 'Ray diagrams for spherical mirrors and lenses, mirror/lens formulas, magnification, and refractive index.',
      topics: ['Reflection by spherical concave and convex mirrors', 'Mirror formula and sign convention rules', 'Refraction through glass slab and Snell’s law', 'Lens formula, magnification, and power of a lens'],
      keyConcepts: ['Focal length', 'Snell\'s Law', 'Power of lens (Diopter)', 'Sign convention'],
      estimatedMarks: 9,
    },
    {
      lessonNumber: 7,
      title: 'Electricity and Magnetic Effects',
      unitName: 'Unit 4: Effects of Current',
      summary: 'Ohm’s law, series/parallel resistances, Joule’s heating law, and electromagnetic fields & forces.',
      topics: ['Ohm\'s law and factors affecting resistance', 'Series and parallel combinations of resistors', 'Electric power and Joule\'s law of heating', 'Magnetic field lines due to straight conductor, circular loop, solenoid', 'Fleming\'s Left-Hand Rule and electric motor principle'],
      keyConcepts: ['Resistivity', 'Equivalent resistance', 'Magnetic flux density', 'Electromagnetic induction'],
      estimatedMarks: 9,
    },
  ],

  mathematics: [
    {
      lessonNumber: 1,
      title: 'Real Numbers and Polynomials',
      unitName: 'Unit 1: Number Systems & Algebra',
      summary: 'Fundamental Theorem of Arithmetic, irrationality proofs, polynomial zeroes, and remainder relationships.',
      topics: ['Fundamental Theorem of Arithmetic (HCF & LCM)', 'Proofs of irrationality of √2, √3, √5', 'Geometrical meaning of zeroes of a polynomial', 'Relationship between zeroes and coefficients of quadratic and cubic polynomials'],
      keyConcepts: ['Prime factorisation', 'Irrationality', 'Quadratic zeroes', 'Discriminant'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 2,
      title: 'Pair of Linear Equations in Two Variables',
      unitName: 'Unit 2: Algebra',
      summary: 'Graphical and algebraic methods for solving simultaneous linear equations and word problem applications.',
      topics: ['Graphical method of solution and consistency conditions', 'Substitution method and Elimination method', 'Cross-multiplication method (where applicable)', 'Applications to speed-distance, work-time, and downstream/upstream problems'],
      keyConcepts: ['Unique/Infinite/No solution criteria', 'Substitution', 'Linear modeling', 'Relative speed'],
      estimatedMarks: 8,
    },
    {
      lessonNumber: 3,
      title: 'Quadratic Equations and Arithmetic Progressions',
      unitName: 'Unit 2: Algebra',
      summary: 'Standard form quadratic solving, nature of roots, nth term and sum of arithmetic series.',
      topics: ['Solution of quadratic equations by factorisation and quadratic formula', 'Nature of roots based on discriminant b² - 4ac', 'nth term of an Arithmetic Progression (AP)', 'Sum of first n terms of an AP with real-life applications'],
      keyConcepts: ['Quadratic formula', 'Discriminant analysis', 'AP common difference', 'Sum of series Sn'],
      estimatedMarks: 9,
    },
    {
      lessonNumber: 4,
      title: 'Triangles and Coordinate Geometry',
      unitName: 'Unit 3: Geometry & Coordinate Geometry',
      summary: 'Similarity criteria of triangles, Basic Proportionality Theorem, distance formula, and section formula.',
      topics: ['Basic Proportionality Theorem (Thales theorem) and its converse', 'Criteria for similarity of triangles (AAA, SSS, SAS)', 'Distance formula in Cartesian coordinates', 'Section formula and midpoint formula coordinates'],
      keyConcepts: ['Thales Theorem', 'Similarity ratio', 'Section formula', 'Collinearity'],
      estimatedMarks: 9,
    },
    {
      lessonNumber: 5,
      title: 'Introduction to Trigonometry & Applications',
      unitName: 'Unit 4: Trigonometry',
      summary: 'Trigonometric ratios, standard angle values, fundamental identities, and heights & distances problems.',
      topics: ['Trigonometric ratios of an acute angle in right triangle', 'Values of sin, cos, tan for 0°, 30°, 45°, 60°, 90°', 'Fundamental identities: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ', 'Angles of elevation and depression in heights & distances'],
      keyConcepts: ['Trigonometric ratios', 'Pythagorean trigonometric identities', 'Angle of elevation', 'Clinometer problems'],
      estimatedMarks: 9,
    },
    {
      lessonNumber: 6,
      title: 'Statistics and Probability',
      unitName: 'Unit 5: Statistics & Probability',
      summary: 'Calculation of mean, median, mode for grouped frequency distributions and empirical probability.',
      topics: ['Mean of grouped data: Direct, Assumed Mean, Step Deviation methods', 'Mode and Median of grouped frequency data', 'Empirical relationship between mean, median, and mode', 'Classical probability of single and composite events'],
      keyConcepts: ['Assumed mean method', 'Modal class', 'Cumulative frequency', 'Probability formula P(E)'],
      estimatedMarks: 8,
    },
  ],
};

/**
 * Parses raw text, curriculum outlines, or textbook table of contents into ExtractedLesson objects.
 */
export function parseLessonsFromRawText(
  text: string,
  subject: string = 'General Science'
): ExtractedLesson[] {
  if (!text || text.trim().length === 0) return [];

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const detectedLessons: ExtractedLesson[] = [];
  let currentLesson: Partial<ExtractedLesson> | null = null;
  let lessonCounter = 1;

  // Regex patterns matching chapter/lesson/unit headers in English and Indian scripts
  const headerRegex = /^(?:Unit|Chapter|Lesson|Module|धडा|पाठ|घटक|प्रकरण|भाग|इकाई)\s*([\dIVX\.\-:]*)\s*[:\.\-–—]?\s*(.*)$/i;
  const numberedTitleRegex = /^(\d{1,2})[\.\)\-:]\s+([A-Z\u0900-\u097F][^\n]{3,80})$/;

  for (const line of lines) {
    const headerMatch = line.match(headerRegex);
    const numberedMatch = !headerMatch ? line.match(numberedTitleRegex) : null;

    if (headerMatch || numberedMatch) {
      if (currentLesson && currentLesson.title) {
        detectedLessons.push(finalizeLesson(currentLesson, lessonCounter++, subject));
      }

      const rawNum = headerMatch ? headerMatch[1].replace(/[^\d]/g, '') : numberedMatch ? numberedMatch[1] : '';
      const rawTitle = (headerMatch ? headerMatch[2] : numberedMatch ? numberedMatch[2] : '').trim();

      currentLesson = {
        lessonNumber: rawNum ? parseInt(rawNum, 10) : lessonCounter,
        title: rawTitle || `Lesson ${lessonCounter}`,
        unitName: `Unit ${Math.ceil(lessonCounter / 2)}`,
        topics: [],
        keyConcepts: [],
        summary: '',
      };
      continue;
    }

    // Sub-topic lines (bullets, dashes, stars)
    if (currentLesson && /^[•\*\-\+–—\d\.]+\s+/.test(line)) {
      const topicText = line.replace(/^[•\*\-\+–—\d\.]+\s+/, '').trim();
      if (topicText.length >= 3 && topicText.length <= 120) {
        currentLesson.topics = currentLesson.topics || [];
        currentLesson.topics.push(topicText);
      }
      continue;
    }

    // If it's a descriptive sentence inside an active lesson
    if (currentLesson && line.length > 20 && !currentLesson.summary) {
      currentLesson.summary = line;
    }
  }

  // Push last lesson
  if (currentLesson && currentLesson.title) {
    detectedLessons.push(finalizeLesson(currentLesson, lessonCounter++, subject));
  }

  return detectedLessons;
}

function finalizeLesson(
  partial: Partial<ExtractedLesson>,
  seq: number,
  subject: string
): ExtractedLesson {
  const num = partial.lessonNumber || seq;
  const title = partial.title?.replace(/^[:\.\-–—\s]+/, '').trim() || `Lesson ${num}`;
  const topics = partial.topics && partial.topics.length > 0 ? partial.topics.slice(0, 8) : [
    `${title} Fundamentals`,
    `${title} Core Principles and Applications`,
    `${title} Problem Solving & Review`,
  ];
  const keyConcepts = partial.keyConcepts && partial.keyConcepts.length > 0 ? partial.keyConcepts : [
    `${title} Definitions`,
    `Governing Principles`,
    `Standard Practice Questions`,
  ];

  return {
    id: `lesson-${num}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    lessonNumber: num,
    title,
    unitName: partial.unitName || `Unit ${Math.ceil(num / 2)}`,
    summary: partial.summary || `Covers core concepts, applications, and student learning outcomes for ${title}.`,
    topics,
    keyConcepts,
    estimatedMarks: partial.estimatedMarks || (seq % 2 === 0 ? 8 : 6),
    selected: true,
  };
}

/**
 * Main Deterministic Lesson Extractor:
 * Tries parsing provided text first. If fewer than 2 lessons are detected,
 * matches the subject or file name against authentic board lesson banks.
 */
export function extractLessonsFromTextOrSubject(params: LessonExtractionParams): ExtractedLesson[] {
  const { text = '', fileName = '', subject = 'General Science' } = params;

  // 1. Try parsing text if provided and substantial
  if (text && text.trim().length > 60) {
    const parsed = parseLessonsFromRawText(text, subject);
    if (parsed.length >= 2) {
      return parsed;
    }
  }

  // 2. Select matching curated board curriculum bank based on subject or fileName
  const lowerSub = `${subject} ${fileName}`.toLowerCase();

  let targetBank: Omit<ExtractedLesson, 'id' | 'selected'>[] | null = null;

  if (/मराठी|marathi|कुमारभारती|अक्षरभारती/i.test(lowerSub)) {
    targetBank = SUBJECT_LESSON_BANKS.marathi;
  } else if (/हिंदी|hindi|स्पर्श|लोकभारती|संचयन|क्षितिज/i.test(lowerSub)) {
    targetBank = SUBJECT_LESSON_BANKS.hindi;
  } else if (/science|भौतिक|रसायन|जीव|विज्ञान/i.test(lowerSub)) {
    targetBank = SUBJECT_LESSON_BANKS.science;
  } else if (/math|गणित|algebra|geometry|arithmetic/i.test(lowerSub)) {
    targetBank = SUBJECT_LESSON_BANKS.mathematics;
  } else {
    // Default to science bank or generate dynamic lessons
    targetBank = SUBJECT_LESSON_BANKS.science;
  }

  return targetBank.map((item, idx) => ({
    ...item,
    id: `lesson-${item.lessonNumber}-${Date.now()}-${idx}`,
    selected: true,
  }));
}
