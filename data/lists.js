/* Word lists tab in Vocabulary (edit freely).
   Adjectives: [German, English, comparative · superlative, opposite, example]
   Prepositions: [German, English, case, short forms, example]
   W-words: [German, English, note, -, example question, typical answer]
   Conjunctions: [German, English, verb position, -, example]
   Time words / Irregular verbs: [German, English, note, -, example] */
DW.data.lists = {
  'Adjectives': { c: '#BE185D', items: [
    ['groß', 'big, tall', 'größer · am größten', 'klein', 'Unser Haus ist groß.'], ['klein', 'small', 'kleiner · am kleinsten', 'groß', 'Die Wohnung ist zu klein.'],
    ['alt', 'old', 'älter · am ältesten', 'neu / jung', 'Mein Auto ist alt.'], ['neu', 'new', 'neuer · am neuesten', 'alt', 'Ich habe ein neues Handy.'],
    ['jung', 'young', 'jünger · am jüngsten', 'alt', 'Meine Schwester ist jünger als ich.'], ['gut', 'good', 'besser · am besten', 'schlecht', 'Das Essen ist sehr gut.'],
    ['schlecht', 'bad', 'schlechter · am schlechtesten', 'gut', 'Das Wetter ist heute schlecht.'], ['schön', 'beautiful, nice', 'schöner · am schönsten', 'hässlich', 'Was für ein schöner Tag!'],
    ['hässlich', 'ugly', 'hässlicher · am hässlichsten', 'schön', 'Die Lampe finde ich hässlich.'], ['teuer', 'expensive', 'teurer · am teuersten', 'billig', 'Die Miete ist zu teuer.'],
    ['billig', 'cheap', 'billiger · am billigsten', 'teuer', 'Im Supermarkt ist Obst billiger.'], ['lang', 'long', 'länger · am längsten', 'kurz', 'Der Film war sehr lang.'],
    ['kurz', 'short', 'kürzer · am kürzesten', 'lang', 'Die Pause ist kurz.'], ['warm', 'warm', 'wärmer · am wärmsten', 'kalt', 'Im Sommer ist es warm.'],
    ['kalt', 'cold', 'kälter · am kältesten', 'warm / heiß', 'Der Kaffee ist kalt.'], ['heiß', 'hot', 'heißer · am heißesten', 'kalt', 'Vorsicht, die Suppe ist heiß!'],
    ['schnell', 'fast', 'schneller · am schnellsten', 'langsam', 'Der Zug fährt schnell.'], ['langsam', 'slow', 'langsamer · am langsamsten', 'schnell', 'Bitte sprechen Sie langsam.'],
    ['leicht', 'easy, light', 'leichter · am leichtesten', 'schwer', 'Die Aufgabe ist leicht.'], ['schwer', 'difficult, heavy', 'schwerer · am schwersten', 'leicht', 'Der Koffer ist schwer.'],
    ['viel', 'much, a lot', 'mehr · am meisten', 'wenig', 'Ich habe viel Arbeit.'], ['wenig', 'little', 'weniger · am wenigsten', 'viel', 'Wir haben wenig Zeit.'],
    ['gern', 'gladly, like to', 'lieber · am liebsten', '–', 'Ich trinke lieber Tee.'], ['hoch', 'high', 'höher · am höchsten', 'niedrig', 'Der Berg ist sehr hoch.'],
    ['nah', 'near', 'näher · am nächsten', 'weit', 'Der Bahnhof ist ganz nah.'], ['weit', 'far', 'weiter · am weitesten', 'nah', 'Ist es weit bis zum Zentrum?'],
    ['früh', 'early', 'früher · am frühesten', 'spät', 'Ich stehe früh auf.'], ['spät', 'late', 'später · am spätesten', 'früh', 'Es ist schon spät.'],
    ['laut', 'loud', 'lauter · am lautesten', 'leise', 'Die Musik ist zu laut.'], ['leise', 'quiet', 'leiser · am leisesten', 'laut', 'Bitte sei leise!'],
    ['voll', 'full', 'voller · am vollsten', 'leer', 'Der Bus ist voll.'], ['leer', 'empty', 'leerer · am leersten', 'voll', 'Der Kühlschrank ist leer.'],
    ['richtig', 'correct', 'richtiger · am richtigsten', 'falsch', 'Die Antwort ist richtig.'], ['falsch', 'wrong', 'falscher · am falschesten', 'richtig', 'Das ist leider falsch.'],
    ['krank', 'ill', 'kränker · am kränksten', 'gesund', 'Ich bin heute krank.'], ['gesund', 'healthy', 'gesünder · am gesündesten', 'krank', 'Obst ist gesund.'],
    ['froh', 'glad', 'froher · am frohesten', 'traurig', 'Ich bin froh, dass du da bist.'], ['traurig', 'sad', 'trauriger · am traurigsten', 'froh / glücklich', 'Warum bist du traurig?'],
    ['hell', 'bright', 'heller · am hellsten', 'dunkel', 'Das Zimmer ist hell.'], ['dunkel', 'dark', 'dunkler · am dunkelsten', 'hell', 'Im Winter wird es früh dunkel.'],
    ['dick', 'thick, fat', 'dicker · am dicksten', 'dünn', 'Das Buch ist sehr dick.'], ['dünn', 'thin', 'dünner · am dünnsten', 'dick', 'Die Wand ist dünn.'],
    ['reich', 'rich', 'reicher · am reichsten', 'arm', 'Er ist sehr reich.'], ['arm', 'poor', 'ärmer · am ärmsten', 'reich', 'Das Land ist arm.'],
    ['wichtig', 'important', 'wichtiger · am wichtigsten', 'unwichtig', 'Das ist sehr wichtig.'], ['interessant', 'interesting', 'interessanter · am interessantesten', 'langweilig', 'Der Kurs ist interessant.']
  ] },
  'Prepositions': { c: '#0E7490', items: [
    ['durch', 'through', 'Akkusativ', '', 'Wir gehen durch den Park.'], ['für', 'for', 'Akkusativ', '', 'Das Geschenk ist für dich.'], ['gegen', 'against, around (time)', 'Akkusativ', '', 'Ich komme gegen acht.'],
    ['ohne', 'without', 'Akkusativ', '', 'Ich trinke Kaffee ohne Zucker.'], ['um', 'around, at (time)', 'Akkusativ', '', 'Der Kurs beginnt um 9 Uhr.'], ['bis', 'until', 'Akkusativ', '', 'Ich arbeite bis Freitag.'],
    ['aus', 'from, out of', 'Dativ', '', 'Ich komme aus Bangladesch.'], ['bei', 'at, near, with', 'Dativ', 'beim = bei dem', 'Ich wohne bei meinen Eltern.'], ['mit', 'with, by', 'Dativ', '', 'Ich fahre mit dem Bus.'],
    ['nach', 'to (cities), after', 'Dativ', '', 'Nach dem Essen gehe ich nach Hause.'], ['seit', 'since, for', 'Dativ', '', 'Ich lerne seit einem Jahr Deutsch.'], ['von', 'from, of', 'Dativ', 'vom = von dem', 'Das ist ein Geschenk von meiner Mutter.'],
    ['zu', 'to (people, places)', 'Dativ', 'zum = zu dem · zur = zu der', 'Ich gehe zum Arzt.'], ['gegenüber', 'opposite', 'Dativ', '', 'Die Bank ist gegenüber der Post.'],
    ['an', 'at, on (vertical)', 'wo? Dativ · wohin? Akkusativ', 'am / ans', 'Das Bild hängt an der Wand.'], ['auf', 'on (surface)', 'wo? Dativ · wohin? Akkusativ', 'aufs', 'Das Buch liegt auf dem Tisch.'],
    ['in', 'in, into', 'wo? Dativ · wohin? Akkusativ', 'im = in dem · ins = in das', 'Ich gehe ins Kino. Ich bin im Kino.'], ['hinter', 'behind', 'wo? Dativ · wohin? Akkusativ', '', 'Der Garten ist hinter dem Haus.'],
    ['neben', 'next to', 'wo? Dativ · wohin? Akkusativ', '', 'Ich sitze neben meiner Kollegin.'], ['über', 'over, above, about', 'wo? Dativ · wohin? Akkusativ', '', 'Die Lampe hängt über dem Tisch.'],
    ['unter', 'under', 'wo? Dativ · wohin? Akkusativ', '', 'Die Katze liegt unter dem Bett.'], ['vor', 'in front of, before, ago', 'wo? Dativ · wohin? Akkusativ', '', 'Ich warte vor dem Kino.'],
    ['zwischen', 'between', 'wo? Dativ · wohin? Akkusativ', '', 'Die Apotheke ist zwischen Bank und Post.'],
    ['wegen', 'because of', 'Genitiv (B1)', '', 'Wegen des Regens bleiben wir zu Hause.'], ['trotz', 'despite', 'Genitiv (B1)', '', 'Trotz der Kälte gehen wir spazieren.'],
    ['während', 'during', 'Genitiv (B1)', '', 'Während des Kurses ist das Handy aus.'], ['statt', 'instead of', 'Genitiv (B1)', '', 'Statt des Autos nehme ich das Rad.']
  ] },
  'W-words': { c: '#6D28D9', items: [
    ['wer?', 'who?', 'person (Nominativ)', '', 'Wer ist das?', 'Das ist meine Kollegin.'], ['wen?', 'whom? (Akk.)', 'person (Akkusativ)', '', 'Wen besuchst du?', 'Meine Eltern.'],
    ['wem?', 'to whom? (Dat.)', 'person (Dativ)', '', 'Wem gehört das Auto?', 'Meinem Bruder.'], ['was?', 'what?', 'thing', '', 'Was machst du am Wochenende?', 'Ich gehe wandern.'],
    ['wo?', 'where?', 'place', '', 'Wo wohnst du?', 'In Soest.'], ['woher?', 'where from?', 'origin', '', 'Woher kommst du?', 'Aus Bangladesch.'],
    ['wohin?', 'where to?', 'direction', '', 'Wohin fährst du?', 'Nach Köln.'], ['wann?', 'when?', 'time', '', 'Wann beginnt der Kurs?', 'Um neun Uhr.'],
    ['warum?', 'why?', 'reason', '', 'Warum lernst du Deutsch?', 'Weil ich in Deutschland arbeite.'], ['wie?', 'how?', 'manner', '', 'Wie geht es dir?', 'Gut, danke!'],
    ['wie viel?', 'how much?', 'amount (uncountable)', '', 'Wie viel kostet das?', 'Zehn Euro.'], ['wie viele?', 'how many?', 'number (countable)', '', 'Wie viele Kinder hast du?', 'Zwei.'],
    ['wie lange?', 'how long?', 'duration', '', 'Wie lange bleibst du?', 'Eine Woche.'], ['wie oft?', 'how often?', 'frequency', '', 'Wie oft trainierst du?', 'Dreimal pro Woche.'],
    ['welcher/welche/welches?', 'which?', 'choice', '', 'Welches Kleid nimmst du?', 'Das blaue.'], ['was für ein?', 'what kind of?', 'kind', '', 'Was für ein Auto hast du?', 'Ein kleines.'],
    ['womit?', 'with what?', 'thing + mit', '', 'Womit fährst du?', 'Mit dem Fahrrad.'], ['wofür?', 'for what?', 'thing + für', '', 'Wofür interessierst du dich?', 'Für Musik.'], ['worauf?', 'on/for what?', 'thing + auf', '', 'Worauf wartest du?', 'Auf den Bus.']
  ] },
  'Conjunctions': { c: '#B45309', items: [
    ['und', 'and', 'position 0 — verb stays 2nd', '', 'Ich koche und du spülst.'], ['aber', 'but', 'position 0', '', 'Ich bin müde, aber ich arbeite noch.'], ['oder', 'or', 'position 0', '', 'Trinkst du Tee oder Kaffee?'],
    ['denn', 'because', 'position 0', '', 'Ich bleibe zu Hause, denn ich bin krank.'], ['sondern', 'but rather', 'position 0', '', 'Nicht heute, sondern morgen.'],
    ['weil', 'because', 'verb to the end', '', 'Ich bleibe zu Hause, weil ich krank bin.'], ['dass', 'that', 'verb to the end', '', 'Ich glaube, dass er recht hat.'], ['wenn', 'if, when(ever)', 'verb to the end', '', 'Wenn es regnet, nehme ich den Bus.'],
    ['ob', 'whether', 'verb to the end', '', 'Weißt du, ob der Laden offen ist?'], ['als', 'when (once in the past)', 'verb to the end', '', 'Als ich klein war, wohnte ich in Dhaka.'],
    ['obwohl', 'although', 'verb to the end', '', 'Obwohl es kalt ist, gehe ich joggen.'], ['damit', 'so that', 'verb to the end', '', 'Ich spreche langsam, damit du mich verstehst.'],
    ['bevor', 'before', 'verb to the end', '', 'Bevor ich esse, wasche ich mir die Hände.'], ['nachdem', 'after', 'verb to the end', '', 'Nachdem er gegessen hatte, ging er.'], ['während', 'while', 'verb to the end', '', 'Während ich koche, hört sie Musik.'],
    ['deshalb', 'therefore', 'verb comes right after it', '', 'Ich bin krank, deshalb bleibe ich zu Hause.'], ['trotzdem', 'nevertheless', 'verb comes right after it', '', 'Es regnet, trotzdem gehen wir raus.'], ['dann', 'then', 'verb comes right after it', '', 'Zuerst lerne ich, dann koche ich.']
  ] },
  'Time words': { c: '#047857', items: [
    ['heute', 'today', '', '', 'Heute habe ich frei.'], ['morgen', 'tomorrow', '', '', 'Morgen fahre ich nach Köln.'], ['gestern', 'yesterday', '', '', 'Gestern war ich im Kino.'],
    ['übermorgen', 'day after tomorrow', '', '', 'Übermorgen ist Samstag.'], ['vorgestern', 'day before yesterday', '', '', 'Vorgestern hat es geregnet.'],
    ['immer', 'always', 'frequency 100%', '', 'Ich trinke immer Kaffee.'], ['meistens', 'mostly', '', '', 'Ich fahre meistens mit dem Rad.'], ['oft', 'often', '', '', 'Wir gehen oft spazieren.'],
    ['manchmal', 'sometimes', '', '', 'Manchmal koche ich.'], ['selten', 'rarely', '', '', 'Ich sehe selten fern.'], ['nie', 'never', 'frequency 0%', '', 'Ich rauche nie.'],
    ['jetzt', 'now', '', '', 'Ich habe jetzt Zeit.'], ['gleich', 'in a moment', '', '', 'Ich komme gleich.'], ['bald', 'soon', '', '', 'Bis bald!'], ['später', 'later', '', '', 'Ich rufe dich später an.'],
    ['schon', 'already', '', '', 'Bist du schon fertig?'], ['noch', 'still', '', '', 'Ich arbeite noch.'], ['morgens', 'in the morning(s)', '', '', 'Morgens trinke ich Tee.'],
    ['abends', 'in the evening(s)', '', '', 'Abends lese ich.'], ['am Montag', 'on Monday', 'am + day', '', 'Am Montag habe ich Kurs.'], ['im Juli', 'in July', 'im + month / season', '', 'Im Juli fahren wir in Urlaub.'], ['um 8 Uhr', 'at 8 o’clock', 'um + clock time', '', 'Der Zug fährt um 8 Uhr ab.']
  ] },
  'Irregular verbs': { c: '#0F766E', items: [
    ['sein', 'to be', 'ist · war · ist gewesen', '', 'Ich bin müde.'], ['haben', 'to have', 'hat · hatte · hat gehabt', '', 'Hast du Zeit?'], ['werden', 'to become', 'wird · wurde · ist geworden', '', 'Es wird kalt.'],
    ['fahren', 'to drive, go', 'fährt · fuhr · ist gefahren', '', 'Er fährt nach Berlin.'], ['gehen', 'to go', 'geht · ging · ist gegangen', '', 'Wir gehen ins Kino.'], ['kommen', 'to come', 'kommt · kam · ist gekommen', '', 'Kommst du mit?'],
    ['essen', 'to eat', 'isst · aß · hat gegessen', '', 'Was isst du gern?'], ['trinken', 'to drink', 'trinkt · trank · hat getrunken', '', 'Ich trinke Wasser.'], ['nehmen', 'to take', 'nimmt · nahm · hat genommen', '', 'Ich nehme den Bus.'],
    ['geben', 'to give', 'gibt · gab · hat gegeben', '', 'Gibst du mir das Salz?'], ['sehen', 'to see', 'sieht · sah · hat gesehen', '', 'Siehst du das Haus?'], ['lesen', 'to read', 'liest · las · hat gelesen', '', 'Sie liest ein Buch.'],
    ['sprechen', 'to speak', 'spricht · sprach · hat gesprochen', '', 'Er spricht drei Sprachen.'], ['schlafen', 'to sleep', 'schläft · schlief · hat geschlafen', '', 'Das Baby schläft.'], ['laufen', 'to run, walk', 'läuft · lief · ist gelaufen', '', 'Er läuft jeden Morgen.'],
    ['treffen', 'to meet', 'trifft · traf · hat getroffen', '', 'Ich treffe meine Freunde.'], ['helfen', 'to help', 'hilft · half · hat geholfen', '', 'Kannst du mir helfen?'], ['finden', 'to find', 'findet · fand · hat gefunden', '', 'Ich finde den Schlüssel nicht.'],
    ['schreiben', 'to write', 'schreibt · schrieb · hat geschrieben', '', 'Ich schreibe eine E-Mail.'], ['bleiben', 'to stay', 'bleibt · blieb · ist geblieben', '', 'Wir bleiben zu Hause.'], ['denken', 'to think', 'denkt · dachte · hat gedacht', '', 'Ich denke an dich.'],
    ['bringen', 'to bring', 'bringt · brachte · hat gebracht', '', 'Bringst du Brot mit?'], ['wissen', 'to know', 'weiß · wusste · hat gewusst', '', 'Ich weiß es nicht.'], ['tragen', 'to carry, wear', 'trägt · trug · hat getragen', '', 'Sie trägt eine Jacke.']
  ] }
};
