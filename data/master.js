/* ============================================================
   MASTER TABLE — the user's own A1 overview, extended to B1.
   Each section: { id, t: title, lv: level, head: [...], rows: [[...]], note }
   Row ids (r) let other pages highlight a row: DW.master.open(['pres-endings', ...])
   ============================================================ */
DW.data.master = [
  { id: 'pron', t: 'Personal pronouns by case', lv: 'A1',
    head: ['Person', 'Nominativ (wer? was?)', 'Akkusativ (wen? was?)', 'Dativ (wem?)', 'Possessive'],
    rows: [
      ['1st sg', 'ich (I)', 'mich (me)', 'mir (to/for me)', 'mein'],
      ['2nd sg', 'du (you)', 'dich (you)', 'dir (to/for you)', 'dein'],
      ['3rd sg', 'er / sie / es', 'ihn / sie / es', 'ihm / ihr / ihm', 'sein / ihr / sein'],
      ['1st pl', 'wir (we)', 'uns (us)', 'uns (to/for us)', 'unser'],
      ['2nd pl', 'ihr (you all)', 'euch', 'euch', 'euer'],
      ['3rd pl / formal', 'sie / Sie', 'sie / Sie', 'ihnen / Ihnen', 'ihr / Ihr']
    ], ids: ['p-ich', 'p-du', 'p-er', 'p-wir', 'p-ihr', 'p-sie'] },
  { id: 'refl', t: 'Reflexive pronouns', lv: 'A2',
    head: ['Person', 'Akkusativ', 'Dativ', 'Example'],
    rows: [['ich', 'mich', 'mir', 'Ich wasche mich. / Ich wasche mir die Hände.'], ['du', 'dich', 'dir', 'Freust du dich?'], ['er/sie/es', 'sich', 'sich', 'Er ärgert sich.'], ['wir', 'uns', 'uns', 'Wir treffen uns.'], ['ihr', 'euch', 'euch', 'Beeilt euch!'], ['sie/Sie', 'sich', 'sich', 'Sie streiten sich.']] },
  { id: 'verb', t: 'Verb endings by tense', lv: 'A1–B1',
    head: ['Person', 'Präsens', 'Perfekt (aux)', 'Präteritum (regular)', 'Plusquamperfekt (aux)', 'Futur I'],
    rows: [
      ['ich', '-e', 'habe / bin', '-te', 'hatte / war', 'werde'],
      ['du', '-st', 'hast / bist', '-test', 'hattest / warst', 'wirst'],
      ['er/sie/es', '-t', 'hat / ist', '-te', 'hatte / war', 'wird'],
      ['wir', '-en', 'haben / sind', '-ten', 'hatten / waren', 'werden'],
      ['ihr', '-t', 'habt / seid', '-tet', 'hattet / wart', 'werdet'],
      ['sie/Sie', '-en', 'haben / sind', '-ten', 'hatten / waren', 'werden']
    ], note: 'Perfekt: aux in position 2 + Partizip II at the end. Futur: werden in position 2 + infinitive at the end. Plusquamperfekt is B1.' },
  { id: 'rules-verb', t: 'Verb rules', lv: 'A1–B1', head: ['Rule', 'How it works', 'Example'],
    rows: [
      ['Stem ends in -d/-t', 'add an -e- before -st/-t', 'du arbeitest, er arbeitet'],
      ['Stem ends in -s/-ß/-z', 'du only adds -t', 'du heißt, du tanzt'],
      ['Vowel change (strong verbs)', 'only du and er/sie/es change: e→i, e→ie, a→ä', 'essen → du isst · fahren → er fährt'],
      ['Separable verb', 'prefix goes to the very end', 'einkaufen → Ich kaufe heute ein.'],
      ['Modal verb', 'modal in position 2, infinitive at the end; ich/er have no ending', 'Ich kann gut kochen.'],
      ['Partizip II regular', 'ge + stem + t', 'machen → gemacht'],
      ['Partizip II irregular', 'ge + (new vowel) stem + en', 'trinken → getrunken'],
      ['Partizip separable', 'ge goes between prefix and stem', 'einkaufen → eingekauft'],
      ['No ge-', 'verbs with be-, ver-, er-, ent-, emp-, zer-, miss- and verbs on -ieren', 'besucht, verkauft, studiert'],
      ['Perfekt with sein', 'movement A→B, change of state, bleiben, sein, passieren', 'Ich bin gefahren. Er ist eingeschlafen.'],
      ['Präteritum regular', 'stem + te + ending; ich and er are the same', 'kaufen → ich kaufte, er kaufte'],
      ['Präteritum modal', 'drop the umlaut, add -te', 'können → konnte, müssen → musste'],
      ['Perfekt with modal', 'haben + infinitive + modal infinitive at the end', 'Ich habe arbeiten müssen.'],
      ['Futur + modal', 'werden + infinitive + modal infinitive', 'Ich werde kommen können.']
    ], ids: ['r-dt', 'r-sz', 'r-vowel', 'r-sep', 'r-modal', 'r-pp-reg', 'r-pp-irr', 'r-pp-sep', 'r-noge', 'r-sein', 'r-prt', 'r-prt-modal', 'r-perf-modal', 'r-fut-modal'] },
  { id: 'modal', t: 'Modal verbs (Präsens / Präteritum)', lv: 'A1–A2',
    head: ['', 'können', 'müssen', 'wollen', 'dürfen', 'sollen', 'mögen / möchten'],
    rows: [['ich/er', 'kann', 'muss', 'will', 'darf', 'soll', 'mag / möchte'], ['du', 'kannst', 'musst', 'willst', 'darfst', 'sollst', 'magst / möchtest'], ['wir/sie', 'können', 'müssen', 'wollen', 'dürfen', 'sollen', 'mögen / möchten'], ['Präteritum ich/er', 'konnte', 'musste', 'wollte', 'durfte', 'sollte', 'mochte']] },
  { id: 'imp', t: 'Imperative', lv: 'A1', head: ['Infinitiv', 'du', 'ihr', 'Sie'],
    rows: [['kommen', 'Komm!', 'Kommt!', 'Kommen Sie!'], ['nehmen (e→i)', 'Nimm!', 'Nehmt!', 'Nehmen Sie!'], ['fahren (no ä)', 'Fahr!', 'Fahrt!', 'Fahren Sie!'], ['sein', 'Sei!', 'Seid!', 'Seien Sie!']] },
  { id: 'art', t: 'Articles by case', lv: 'A1–A2',
    head: ['', 'Nominativ m · f · n · pl', 'Akkusativ', 'Dativ', 'Genitiv'],
    rows: [
      ['Definite', 'der · die · das · die', 'den · die · das · die', 'dem · der · dem · den (+n)', 'des (+s) · der · des (+s) · der'],
      ['Indefinite', 'ein · eine · ein · –', 'einen · eine · ein · –', 'einem · einer · einem · –', 'eines · einer · eines · –'],
      ['Negative', 'kein · keine · kein · keine', 'keinen · keine · kein · keine', 'keinem · keiner · keinem · keinen', 'keines · keiner · keines · keiner'],
      ['Possessive (mein)', 'mein · meine · mein · meine', 'meinen · meine · mein · meine', 'meinem · meiner · meinem · meinen', 'meines · meiner · meines · meiner']
    ], note: 'Only masculine changes in Akkusativ. Dativ plural adds -n to the noun (den Kindern).' , ids: ['a-def', 'a-indef', 'a-neg', 'a-poss'] },
  { id: 'adj', t: 'Adjective endings', lv: 'A2–B1',
    head: ['After …', 'Nominativ m · f · n · pl', 'Akkusativ', 'Dativ', 'Genitiv'],
    rows: [
      ['der / die / das', '-e · -e · -e · -en', '-en · -e · -e · -en', '-en everywhere', '-en everywhere'],
      ['ein / kein / mein', '-er · -e · -es · -en', '-en · -e · -es · -en', '-en everywhere', '-en everywhere'],
      ['no article', '-er · -e · -es · -e', '-en · -e · -es · -e', '-em · -er · -em · -en', '-en · -er · -en · -er']
    ], note: 'Easy rule: after der/die/das only Nominativ singular and Akkusativ f/n take -e, everything else -en. After ein the adjective shows the gender where ein has no ending (ein guter Mann, ein gutes Kind). No article: adjective takes the article’s ending.' },
  { id: 'comp', t: 'Comparative & superlative', lv: 'A1–A2', head: ['Form', 'Rule', 'Example'],
    rows: [['Komparativ', 'adjective + -er (+ als); short a/o/u often get an umlaut', 'groß → größer als'], ['Superlativ', 'am + adjective + -(e)sten', 'am größten'], ['the same', 'so + adjective + wie', 'so groß wie'], ['irregular', '', 'gut–besser–am besten · viel–mehr–am meisten · gern–lieber–am liebsten · hoch–höher–am höchsten']] },
  { id: 'noun', t: 'Noun rules', lv: 'A1–A2', head: ['Rule', 'How', 'Example'],
    rows: [
      ['Plural endings', '-e, -(e)n, -er, -s, – ; a/o/u often get an umlaut', 'Tisch–Tische · Frau–Frauen · Kind–Kinder · Auto–Autos · Apfel–Äpfel'],
      ['Female person', 'add -in (often with umlaut)', 'Lehrer → Lehrerin · Arzt → Ärztin'],
      ['Diminutive', 'add -chen or -lein, always das, a/o/u get umlaut', 'Haus → das Häuschen'],
      ['Gender hints: die', '-ung, -heit, -keit, -schaft, -ion, -tät, -ie, most -e', 'die Zeitung, die Freiheit'],
      ['Gender hints: der', '-er (persons), -ling, -ismus, days, months, seasons', 'der Lehrer, der Montag'],
      ['Gender hints: das', '-chen, -lein, -ment, -um, infinitives as nouns', 'das Mädchen, das Essen'],
      ['n-Deklination (B1)', 'some masculine nouns add -(e)n outside Nominativ', 'der Kollege → den Kollegen']
    ], ids: ['n-plural', 'n-in', 'n-chen', 'g-die', 'g-der', 'g-das', 'n-ndekl'] },
  { id: 'prep', t: 'Prepositions by case', lv: 'A1–B1', head: ['Case', 'Prepositions', 'Example'],
    rows: [
      ['Akkusativ', 'durch, für, gegen, ohne, um, bis', 'für meinen Bruder'],
      ['Dativ', 'aus, bei, mit, nach, seit, von, zu, gegenüber', 'mit dem Bus · zum Arzt'],
      ['Two-way (Wechsel)', 'an, auf, hinter, in, neben, über, unter, vor, zwischen', 'wohin? → Akk (ins Kino) · wo? → Dat (im Kino)'],
      ['Genitiv (B1)', 'wegen, trotz, während, statt, innerhalb, außerhalb', 'wegen des Regens'],
      ['Short forms', 'im, ins, am, ans, zum, zur, beim, vom', 'in dem → im · zu der → zur']
    ] },
  { id: 'conn', t: 'Conjunctions & verb position', lv: 'A1–B1', head: ['Type', 'Words', 'Verb position', 'Example'],
    rows: [
      ['Position 0', 'und, aber, oder, denn, sondern', 'no change (verb 2nd)', 'Ich bleibe, denn ich bin krank.'],
      ['Adverb (position 1)', 'deshalb, trotzdem, dann, sonst, danach', 'verb comes right after it', 'Ich bin krank, deshalb bleibe ich.'],
      ['Subordinate', 'weil, dass, wenn, ob, als, obwohl, damit, bevor, nachdem, während, bis, seit', 'verb at the very end', '…, weil ich krank bin.'],
      ['Two-part (B1)', 'entweder…oder, weder…noch, sowohl…als auch, nicht nur…sondern auch, je…desto', '', 'Je mehr ich lerne, desto besser spreche ich.']
    ] },
  { id: 'sent', t: 'Sentence order', lv: 'A1', head: ['Type', 'Order', 'Example'],
    rows: [['Statement', 'X + VERB + rest', 'Heute gehe ich ins Kino.'], ['W-question', 'W-word + VERB + subject + rest?', 'Wo wohnst du?'], ['Yes/no question', 'VERB + subject + rest?', 'Kommst du mit?'], ['Imperative', 'VERB (+ Sie) + rest + bitte', 'Kommen Sie bitte herein.'], ['Sentence bracket', 'verb 1 in position 2, verb 2 at the end', 'Ich habe heute Pizza gegessen.']] },
  { id: 'rel', t: 'Relative pronouns', lv: 'A2–B1', head: ['', 'm', 'f', 'n', 'pl'],
    rows: [['Nominativ', 'der', 'die', 'das', 'die'], ['Akkusativ', 'den', 'die', 'das', 'die'], ['Dativ', 'dem', 'der', 'dem', 'denen'], ['Genitiv', 'dessen', 'deren', 'dessen', 'deren']], note: 'Verb at the end of the relative clause. After alles/etwas/nichts → was; for places → wo.' },
  { id: 'konj', t: 'Konjunktiv II', lv: 'A2–B1', head: ['', 'sein', 'haben', 'werden (würde)', 'können', 'sollen'],
    rows: [['ich/er', 'wäre', 'hätte', 'würde', 'könnte', 'sollte'], ['du', 'wärst', 'hättest', 'würdest', 'könntest', 'solltest'], ['wir/sie', 'wären', 'hätten', 'würden', 'könnten', 'sollten']], note: 'Wishes, polite requests, advice, unreal conditions. Past: hätte/wäre + Partizip II.' },
  { id: 'passiv', t: 'Passive', lv: 'B1', head: ['Tense', 'Form', 'Example'],
    rows: [['Präsens', 'wird + Partizip II', 'Das Haus wird gebaut.'], ['Präteritum', 'wurde + Partizip II', 'Das Haus wurde gebaut.'], ['Perfekt', 'ist + Partizip II + worden', 'Das Haus ist gebaut worden.'], ['with modal', 'modal + Partizip II + werden', 'Das Haus muss gebaut werden.']] },
  { id: 'vprep', t: 'Verbs with fixed prepositions (common)', lv: 'A2–B1', head: ['Verb', 'Preposition + case', 'Example'],
    rows: [['warten', 'auf + Akk', 'Ich warte auf den Bus.'], ['sich freuen', 'auf (future) / über (now) + Akk', 'Ich freue mich auf den Urlaub.'], ['sich interessieren', 'für + Akk', 'Er interessiert sich für Kunst.'], ['denken', 'an + Akk', 'Ich denke an dich.'], ['Angst haben', 'vor + Dat', 'Sie hat Angst vor Hunden.'], ['teilnehmen', 'an + Dat', 'Ich nehme am Kurs teil.'], ['sprechen', 'über + Akk / mit + Dat', 'Wir sprechen über das Problem.'], ['sich kümmern', 'um + Akk', 'Ich kümmere mich um die Kinder.']] }
];
