/*
  Word Legends – Vokabeldaten
  ---------------------------------------------------------------
  Eine Unit = eine Vokabelliste aus dem Buch. Neue Units einfach
  unten anhängen. Die ids NIE ändern – der Lernfortschritt hängt daran.

  Felder pro Wort:
    id    eindeutig, z. B. 'u1-give'
    sec   Übungsnummer im Buch ('' = ohne Nummer) bzw. Seite bei Word Files ('S.12')
    grp   (optional) Überschrift in der Kartenübersicht, z. B. 'In the classroom'
    en    englisch, so wie im Buch
    de    deutsch, so wie im Buch (bei Word Files ohne deutsche Wörter: übliche Übersetzung)
    ex    Beispielsatz; [eckige Klammern] = Lücke im Lückentext.
          Aus dem Buch, wo es dort einen gibt – sonst ein einfacher Satz mit dem Stoff der Unit.
    alt   (optional) alle richtigen Antworten, wenn es mehrere gibt
    main  (optional) Form, die beim Abschreiben angezeigt wird
    say   (optional) was die Vorlesestimme sagt
    hint  (optional) Zusatz unter dem deutschen Wort, wenn es mehrdeutig ist
    tip   (optional) Merktipp nach der Antwort
    syn   (optional) ids von Wörtern, die auch passen würden (gilt als „fast richtig“)
    nohear (optional) true = nie als Hördiktat, weil es wie ein anderes Wort klingt (eye/I, sea/see, two/to)
    bad   (optional) Formen, die falsch zählen, obwohl nur 1 Buchstabe fehlt (z. B. 'feets' – sonst wäre es „Fast!“)
    cap   (optional) Wort mit großem Anfangsbuchstaben (Monday): klein geschrieben ist nur „Fast!“
    (apart pro Unit: Gruppen von ids, die nicht am selben Tag neu eingeführt werden)
*/
window.UNITS = [
  {
    id: 'u1',
    title: 'Unit 1',
    source: 'WB Seite 11–13',
    // Diese Wörter kommen nie am selben Tag neu dazu (Gegensätze und leicht Verwechselbares stören sich beim Lernen)
    apart: [
      ['u1-open', 'u1-close'],
      ['u1-sitdown', 'u1-standup'],
      ['u1-love', 'u1-hate'],
      ['u1-their', 'u1-your', 'u1-our'],
      ['u1b-boy', 'u1b-girl'],
      ['u1r-pen', 'u1r-pencil'],
      ['u1k-shirt', 'u1b-tshirt']
    ],
    words: [
      // ---- WB S. 11: Wörter, die du schon kennst ----
      { id: 'u1b-a', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'a', de: 'ein, eine', alt: ['a', 'an'], ex: 'This is [a] cat.', tip: 'Vor a, e, i, o, u heißt es an: an apple, an orange pen.' },
      { id: 'u1b-the', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'the', de: 'der, die, das', ex: 'Look at [the] board.' },
      { id: 'u1b-and', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'and', de: 'und', ex: 'The parrot is blue [and] yellow.' },
      { id: 'u1b-yes', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'yes', de: 'ja', ex: 'Are you eleven? – [Yes], I am.' },
      { id: 'u1b-not', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'not', de: 'nicht', ex: "I'm [not] ten." },
      { id: 'u1b-i', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'I', de: 'ich', ex: '[I] am eleven.', tip: 'I schreibt man immer groß – auch mitten im Satz.', nohear: true },
      { id: 'u1b-you', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'you', de: 'du; Sie; ihr', ex: 'Are [you] happy?' },
      { id: 'u1b-please', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'please', de: 'bitte', ex: 'Can you spell it, [please]?' },
      { id: 'u1b-thankyou', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'thank you', de: 'danke', alt: ['thank you', 'thanks'] },
      { id: 'u1b-say', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'to say', de: 'sagen', ex: '[Say] hello.' },
      { id: 'u1b-sing', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'to sing', de: 'singen', ex: "Let's [sing] a song!" },
      { id: 'u1b-boy', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'boy', de: 'Junge, Bub', ex: 'Tom is a [boy].' },
      { id: 'u1b-girl', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'girl', de: 'Mädchen', ex: 'Sue is a [girl].' },
      { id: 'u1b-school', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'school', de: 'Schule', ex: "It's time for [school]." },
      { id: 'u1b-apple', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'apple', de: 'Apfel', ex: 'The [apple] is red.', tip: 'an apple – vor a, e, i, o, u heißt es an.' },
      { id: 'u1b-ball', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'ball', de: 'Ball', ex: 'The [ball] is under the chair.' },
      { id: 'u1b-cat', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'cat', de: 'Katze', ex: 'The [cat] is on the box.' },
      { id: 'u1b-dog', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'dog', de: 'Hund', ex: 'Can I bring my [dog], Buddy?' },
      { id: 'u1b-bear', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'bear', de: 'Bär', ex: 'The [bear] is big.' },
      { id: 'u1b-fish', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'fish', de: 'Fisch', ex: 'The [fish] is in the water.', tip: 'Mehrzahl: three fish – bleibt gleich!' },
      { id: 'u1b-frog', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'frog', de: 'Frosch', ex: 'How many [frog]s can you see?' },
      { id: 'u1b-crocodile', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'crocodile', de: 'Krokodil', ex: 'The [crocodile] is green.', tip: 'Englisch mit c statt k: crocodile.' },
      { id: 'u1b-gorilla', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'gorilla', de: 'Gorilla', ex: 'The [gorilla] is black.' },
      { id: 'u1b-insect', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'insect', de: 'Insekt', ex: 'I eat [insect]s.', tip: 'Englisch mit c statt k: insect.' },
      { id: 'u1b-honey', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'honey', de: 'Honig', ex: 'Bears love [honey].' },
      { id: 'u1b-tshirt', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'T-shirt', de: 'T-Shirt', ex: 'My [T-shirt] is blue.' },
      { id: 'u1b-hello', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'Hello!', de: 'Hallo!', alt: ['hello'] },
      { id: 'u1b-bye', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'Bye!', de: 'Tschüss!', alt: ['bye'], ex: 'I must go. [Bye]!' },
      { id: 'u1b-name', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: "What's your name?", de: 'Wie heißt du?', alt: ["what's your name", 'what is your name'] },
      { id: 'u1b-myname', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: 'My name is John.', de: 'Ich heiße John.', alt: ['my name is john'] },
      { id: 'u1b-im', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: "I'm Joanna.", de: 'Ich bin Joanna.', alt: ["i'm joanna", 'i am joanna'] },
      { id: 'u1b-sorry', sec: 'S.11', grp: 'Wörter, die du schon kennst', en: "I'm sorry.", de: 'Es tut mir leid.', alt: ["i'm sorry", 'i am sorry'] },

      // ---- WB S. 11: Numbers ----
      { id: 'u1n-1', sec: 'S.11', grp: 'Numbers', en: 'one', de: '1', hint: 'als Wort' },
      { id: 'u1n-2', sec: 'S.11', grp: 'Numbers', en: 'two', de: '2', hint: 'als Wort', nohear: true },
      { id: 'u1n-3', sec: 'S.11', grp: 'Numbers', en: 'three', de: '3', hint: 'als Wort' },
      { id: 'u1n-4', sec: 'S.11', grp: 'Numbers', en: 'four', de: '4', hint: 'als Wort', nohear: true },
      { id: 'u1n-5', sec: 'S.11', grp: 'Numbers', en: 'five', de: '5', hint: 'als Wort' },
      { id: 'u1n-6', sec: 'S.11', grp: 'Numbers', en: 'six', de: '6', hint: 'als Wort' },
      { id: 'u1n-7', sec: 'S.11', grp: 'Numbers', en: 'seven', de: '7', hint: 'als Wort' },
      { id: 'u1n-8', sec: 'S.11', grp: 'Numbers', en: 'eight', de: '8', hint: 'als Wort', tip: 'Das gh spricht man nicht: eight.' },
      { id: 'u1n-9', sec: 'S.11', grp: 'Numbers', en: 'nine', de: '9', hint: 'als Wort' },
      { id: 'u1n-10', sec: 'S.11', grp: 'Numbers', en: 'ten', de: '10', hint: 'als Wort' },
      { id: 'u1n-11', sec: 'S.11', grp: 'Numbers', en: 'eleven', de: '11', hint: 'als Wort' },
      { id: 'u1n-12', sec: 'S.11', grp: 'Numbers', en: 'twelve', de: '12', hint: 'als Wort' },
      { id: 'u1n-13', sec: 'S.11', grp: 'Numbers', en: 'thirteen', de: '13', hint: 'als Wort', tip: 'Nicht threeteen: thir-teen.' },
      { id: 'u1n-14', sec: 'S.11', grp: 'Numbers', en: 'fourteen', de: '14', hint: 'als Wort' },
      { id: 'u1n-15', sec: 'S.11', grp: 'Numbers', en: 'fifteen', de: '15', hint: 'als Wort', tip: 'Nicht fiveteen: fif-teen.' },
      { id: 'u1n-16', sec: 'S.11', grp: 'Numbers', en: 'sixteen', de: '16', hint: 'als Wort' },
      { id: 'u1n-17', sec: 'S.11', grp: 'Numbers', en: 'seventeen', de: '17', hint: 'als Wort' },
      { id: 'u1n-18', sec: 'S.11', grp: 'Numbers', en: 'eighteen', de: '18', hint: 'als Wort', tip: 'Nur ein t: eigh-teen.' },
      { id: 'u1n-19', sec: 'S.11', grp: 'Numbers', en: 'nineteen', de: '19', hint: 'als Wort' },
      { id: 'u1n-20', sec: 'S.11', grp: 'Numbers', en: 'twenty', de: '20', hint: 'als Wort' },
      { id: 'u1n-21', sec: 'S.11', grp: 'Numbers', en: 'twenty-one', de: '21', hint: 'als Wort', tip: 'Mit Bindestrich: twenty-one.' },
      { id: 'u1n-22', sec: 'S.11', grp: 'Numbers', en: 'twenty-two', de: '22', hint: 'als Wort', tip: 'Mit Bindestrich: twenty-two.' },
      { id: 'u1n-23', sec: 'S.11', grp: 'Numbers', en: 'twenty-three', de: '23', hint: 'als Wort', tip: 'Mit Bindestrich: twenty-three.' },
      { id: 'u1n-24', sec: 'S.11', grp: 'Numbers', en: 'twenty-four', de: '24', hint: 'als Wort', tip: 'Mit Bindestrich: twenty-four.' },
      { id: 'u1n-25', sec: 'S.11', grp: 'Numbers', en: 'twenty-five', de: '25', hint: 'als Wort', tip: 'Mit Bindestrich: twenty-five.' },

      // ---- WB S. 11: Colours ----
      { id: 'u1c-red', sec: 'S.11', grp: 'Colours', en: 'red', de: 'rot', ex: 'My school bag is [red].' },
      { id: 'u1c-yellow', sec: 'S.11', grp: 'Colours', en: 'yellow', de: 'gelb', ex: 'My pencil is [yellow].' },
      { id: 'u1c-blue', sec: 'S.11', grp: 'Colours', en: 'blue', de: 'blau', ex: "I love [blue]. It's my favourite colour." },
      { id: 'u1c-green', sec: 'S.11', grp: 'Colours', en: 'green', de: 'grün', ex: '[Green] is my favourite colour.' },
      { id: 'u1c-orange', sec: 'S.11', grp: 'Colours', en: 'orange', de: 'orange', ex: 'The ruler is [orange].', tip: 'an orange ruler – vor orange heißt es an.' },
      { id: 'u1c-brown', sec: 'S.11', grp: 'Colours', en: 'brown', de: 'braun', ex: 'The monkey is [brown].' },
      { id: 'u1c-pink', sec: 'S.11', grp: 'Colours', en: 'pink', de: 'rosa, pink', ex: 'I hate [pink].' },
      { id: 'u1c-white', sec: 'S.11', grp: 'Colours', en: 'white', de: 'weiß', ex: 'The board is [white].' },
      { id: 'u1c-black', sec: 'S.11', grp: 'Colours', en: 'black', de: 'schwarz', ex: 'The chair is [black].' },
      { id: 'u1c-grey', sec: 'S.11', grp: 'Colours', en: 'grey', de: 'grau', ex: 'The stone is [grey].', tip: 'Britisches Englisch: grey mit e.' },

      // ---- WB S. 12: In the classroom ----
      { id: 'u1r-projector', sec: 'S.12', grp: 'In the classroom', en: 'projector', de: 'Projektor, Beamer', ex: "There's a [projector] in our classroom." },
      { id: 'u1r-sound', sec: 'S.12', grp: 'In the classroom', en: 'sound system', de: 'Tonanlage, Lautsprecher', ex: 'The [sound system] is next to the board.' },
      { id: 'u1r-board', sec: 'S.12', grp: 'In the classroom', en: 'board', de: 'Tafel', ex: 'Clean the [board].', nohear: true },
      { id: 'u1r-window', sec: 'S.12', grp: 'In the classroom', en: 'window', de: 'Fenster', ex: 'Open the [window].' },
      { id: 'u1r-door', sec: 'S.12', grp: 'In the classroom', en: 'door', de: 'Tür', ex: 'Close the [door].' },
      { id: 'u1r-desk', sec: 'S.12', grp: 'In the classroom', en: 'desk', de: '(Schreib-)Tisch, Pult', ex: "There's a book on my [desk]." },
      { id: 'u1r-scissors', sec: 'S.12', grp: 'In the classroom', en: 'scissors', de: 'Schere', ex: 'The [scissors] are on the desk.', tip: 'scissors gibt es nur in der Mehrzahl: The scissors are …' },
      { id: 'u1r-ruler', sec: 'S.12', grp: 'In the classroom', en: 'ruler', de: 'Lineal', ex: 'My [ruler] is in my school bag.' },
      { id: 'u1r-floor', sec: 'S.12', grp: 'In the classroom', en: 'floor', de: '(Fuß-)Boden', ex: 'In my classroom, the [floor] is green.' },
      { id: 'u1r-tablet', sec: 'S.12', grp: 'In the classroom', en: 'tablet', de: 'Tablet', ex: 'The [tablet] is on the desk.' },
      { id: 'u1r-pencilcase', sec: 'S.12', grp: 'In the classroom', en: 'pencil case', de: 'Federpennal', ex: "Here's your [pencil case]." },
      { id: 'u1r-chair', sec: 'S.12', grp: 'In the classroom', en: 'chair', de: 'Stuhl, Sessel', ex: 'The [chair] is behind the desk.' },
      { id: 'u1r-watercolours', sec: 'S.12', grp: 'In the classroom', en: 'watercolours', de: 'Wasserfarben', ex: 'The [watercolours] are on the desk.', tip: 'Britisches Englisch: colour mit u – watercolours.' },
      { id: 'u1r-paintbrush', sec: 'S.12', grp: 'In the classroom', en: 'paintbrush', de: 'Pinsel', ex: 'The [paintbrush] is next to the watercolours.' },
      { id: 'u1r-schoolbag', sec: 'S.12', grp: 'In the classroom', en: 'school bag', de: 'Schultasche', ex: 'Give me your [school bag].' },
      { id: 'u1r-pencil', sec: 'S.12', grp: 'In the classroom', en: 'pencil', de: 'Bleistift', ex: 'The [pencil] is yellow.' },
      { id: 'u1r-gluestick', sec: 'S.12', grp: 'In the classroom', en: 'glue stick', de: 'Klebestift', ex: 'The [glue stick] is in my pencil case.' },
      { id: 'u1r-pen', sec: 'S.12', grp: 'In the classroom', en: 'pen', de: 'Füllfeder, Kugelschreiber', ex: 'My [pen] is blue.' },
      { id: 'u1r-exercisebook', sec: 'S.12', grp: 'In the classroom', en: 'exercise book', de: '(Schul-)Heft', ex: 'Write the numbers in your [exercise book].' },
      { id: 'u1r-sharpener', sec: 'S.12', grp: 'In the classroom', en: 'pencil sharpener', de: 'Spitzer', ex: 'The [pencil sharpener] is next to the rubber.' },
      { id: 'u1r-rubber', sec: 'S.12', grp: 'In the classroom', en: 'rubber', de: 'Radiergummi', ex: 'The [rubber] is white.' },

      // ---- WB S. 12: Cool clothes ----
      { id: 'u1k-hairband', sec: 'S.12', grp: 'Cool clothes', en: 'hairband', de: 'Haarreif', ex: 'My [hairband] is yellow.' },
      { id: 'u1k-sunglasses', sec: 'S.12', grp: 'Cool clothes', en: 'sunglasses', de: 'Sonnenbrille', ex: 'My [sunglasses] are on the desk.', tip: 'sunglasses ist Mehrzahl: My sunglasses are …' },
      { id: 'u1k-shirt', sec: 'S.12', grp: 'Cool clothes', en: 'shirt', de: 'Hemd; Bluse', ex: 'My [shirt] is white.' },
      { id: 'u1k-schooltie', sec: 'S.12', grp: 'Cool clothes', en: 'school tie', de: 'Schulkrawatte', ex: 'Can you find my [school tie]?' },
      { id: 'u1k-hat', sec: 'S.12', grp: 'Cool clothes', en: 'hat', de: 'Hut; Mütze', ex: 'The [hat] is on the chair.' },
      { id: 'u1k-sweater', sec: 'S.12', grp: 'Cool clothes', en: 'sweater', de: 'Pullover', ex: 'My [sweater] is blue.' },
      { id: 'u1k-skirt', sec: 'S.12', grp: 'Cool clothes', en: 'skirt', de: 'Rock', ex: 'The [skirt] is grey.' },
      { id: 'u1k-socks', sec: 'S.12', grp: 'Cool clothes', en: 'socks', de: 'Socken', ex: 'My [socks] are black.' },
      { id: 'u1k-shoe', sec: 'S.12', grp: 'Cool clothes', en: 'shoe', de: 'Schuh', ex: 'The frog is in the [shoe].' },

      // ---- WB S. 13: MORE Words and Phrases ----
      { id: 'u1-give', sec: '', en: 'to give', de: 'geben', ex: '[Give] me your school bag.' },
      { id: 'u1-time', sec: '', en: 'time', de: 'Zeit', ex: "It's [time] for school." },
      { id: 'u1-understand', sec: '', en: 'to understand', de: 'verstehen', ex: 'I [understand] the question.' },
      { id: 'u1-write', sec: '', en: 'to write', de: 'schreiben', ex: '[Write] the numbers.', tip: 'Das w am Anfang spricht man nicht: write.' },

      { id: 'u1-enjoy', sec: '1', en: 'to enjoy', de: 'genießen', ex: '[Enjoy] the music.' },
      { id: 'u1-listen', sec: '1', en: 'to listen', de: 'zuhören', ex: '[Listen] to the song.', tip: 'Das t spricht man nicht: lis-ten. Man sagt listen to …' },
      { id: 'u1-love', sec: '1', en: 'to love', de: 'lieben', ex: "I [love] blue. It's my favourite colour.", tip: 'Gegenteil: to hate' },
      { id: 'u1-more', sec: '1', en: 'more', de: 'mehr', ex: 'I want [more]!' },
      { id: 'u1-read', sec: '1', en: 'to read', de: 'lesen', ex: '[Read] the text.' },

      { id: 'u1-their', sec: '2', en: 'their', de: 'ihr/e', hint: 'gehört mehreren Personen', ex: "What's [their] address?", tip: 'their = ihr/e, there = dort. Die beiden klingen gleich!', nohear: true },

      { id: 'u1-ask', sec: '4', en: 'to ask', de: 'fragen', ex: 'Can I [ask] you a question?' },
      { id: 'u1-address', sec: '4', en: '(email) address', de: '(E-Mail-)Adresse', alt: ['address', 'email address', 'e-mail address'], main: 'email address', say: 'email address', ex: 'My email [address] is sara@linkways.com.', tip: 'Im Englischen mit dd und ss: a-dd-re-ss.' },
      { id: 'u1-howareyou', sec: '4', en: 'How are you?', de: 'Wie geht es dir/Ihnen/euch?', ex: "[How are you]? – I'm fine." },
      { id: 'u1-fine', sec: '4', en: "I am (= I'm) fine.", de: 'Es geht mir gut.', alt: ['i am fine', "i'm fine"], main: "I'm fine.", say: "I'm fine.", ex: "How are you? – [I'm fine].", tip: "I'm ist die Kurzform von I am." },
      { id: 'u1-meet', sec: '4', en: 'to meet', de: 'kennenlernen; sich treffen', ex: 'Nice to [meet] you!' },
      { id: 'u1-then', sec: '4', en: 'then', de: 'dann, danach', ex: 'Listen to the dialogue. [Then] read it.' },
      { id: 'u1-your', sec: '4', en: 'your', de: 'dein/e; Ihr/e; euer/eure', ex: "What's [your] email address?" },

      { id: 'u1-look', sec: '7', en: 'to look', de: 'sehen, schauen; Schau mal.', ex: '[Look] at the animals.', tip: 'look at = anschauen' },
      { id: 'u1-or', sec: '7', en: 'or', de: 'oder', ex: 'Tick [or] correct the numbers.' },

      { id: 'u1-eat', sec: '8', en: 'to eat', de: 'essen; fressen', ex: 'I [eat] insects.' },
      { id: 'u1-go', sec: '8', en: 'to go', de: 'gehen', ex: 'I must [go]. Bye.' },
      { id: 'u1-must', sec: '8', en: 'must', de: 'müssen', ex: 'I [must] go.', tip: 'must steht ohne to: I must go.' },

      { id: 'u1-howmany', sec: '9', en: 'how many', de: 'wie viele', ex: '[How many] frogs can you see?' },

      { id: 'u1-hate', sec: '12', en: 'to hate', de: 'hassen, nicht ausstehen können', ex: 'I [hate] pink.', tip: 'Gegenteil: to love' },
      { id: 'u1-here', sec: '12', en: 'here', de: 'hier', ex: "[Here]'s your pencil case.", tip: 'here = hier, hear = hören. Die beiden klingen gleich!', nohear: true },
      { id: 'u1-it', sec: '12', en: 'it', de: 'es', ex: "[It]'s yellow.", tip: "It's ist die Kurzform von It is." },
      { id: 'u1-lets', sec: '12', en: "Let's …", de: 'Lass(t) …', hint: 'wie in: Lasst uns singen!', alt: ["let's"], main: "Let's", say: "Let's", ex: "[Let's] sing a song!", tip: "Let's = Let us. Den Apostroph nicht vergessen!" },
      { id: 'u1-midnight', sec: '12', en: 'midnight', de: 'Mitternacht', ex: "It's twelve o'clock – [midnight].", tip: 'Das gh spricht man nicht: mid-night.' },
      { id: 'u1-our', sec: '12', en: 'our', de: 'unser/e', ex: 'This is [our] school.' },

      { id: 'u1-favourite', sec: 'OYW1', en: 'favourite', de: 'Lieblings-', ex: 'Green is my [favourite] colour.', tip: 'Britisches Englisch: favo-u-rite, mit u.' },
      { id: 'u1-find', sec: 'OYW1', en: 'to find', de: 'finden', ex: 'Can you [find] my school tie?' },
      { id: 'u1-light', sec: 'OYW1', en: 'light', de: 'hell', hint: 'bei Farben, z. B. hellblau', ex: 'My favourite colour is [light] blue.', tip: 'Das gh spricht man nicht: light.' },

      { id: 'u1-child', sec: '15', en: 'child', de: 'Kind', ex: 'The [child] is in class 1A.', tip: 'Mehrzahl: children (Kinder).' },
      { id: 'u1-clean', sec: '15', en: 'to clean', de: 'sauber machen, putzen', ex: '[Clean] the board.' },
      { id: 'u1-close', sec: '15', en: 'to close', de: 'schließen, zumachen', ex: '[Close] the door.', tip: 'Gegenteil: to open' },
      { id: 'u1-open', sec: '15', en: 'to open', de: 'öffnen, aufmachen', ex: '[Open] the window.', tip: 'Gegenteil: to close' },
      { id: 'u1-picture', sec: '15', en: 'picture', de: 'Bild', ex: 'Look at the [picture]s.' },
      { id: 'u1-sitdown', sec: '15', en: 'to sit down', de: 'sich (hin-)setzen', ex: '[Sit down], children.', tip: 'Gegenteil: to stand up' },
      { id: 'u1-speak', sec: '15', en: 'to speak', de: 'sprechen', ex: "Don't [speak]. Listen.", syn: ['u2-talk'] },
      { id: 'u1-standup', sec: '15', en: 'to stand up', de: 'aufstehen', ex: "Don't [stand up]. Sit down.", tip: 'Gegenteil: to sit down' },
      { id: 'u1-takeout', sec: '15', en: 'to take out', de: 'herausnehmen', ex: '[Take out] your books.' },

      { id: 'u1-class', sec: '18', en: 'class', de: '(Schul-)Klasse', ex: "I'm in [class] 1A.", tip: 'class schreibt man mit ss.' }
    ]
  },
  {
    id: 'u2',
    title: 'Unit 2',
    source: 'WB Seite 20–21',
    apart: [
      ['u2-he', 'u2-she', 'u2-they', 'u2-we'],
      ['u2-behind', 'u2-infrontof'],
      ['u2-on', 'u2-under', 'u2-in'],
      ['u2-big', 'u2-small'],
      ['u2-at', 'u2-to']
    ],
    words: [
      // ---- WB S. 20: At the wildlife park (Wörter, die nicht auf S. 21 stehen) ----
      { id: 'u2-monkey', sec: 'S.20', grp: 'At the wildlife park', en: 'monkey', de: 'Affe', ex: 'The [monkey]s are behind the tree.' },
      { id: 'u2-parrot', sec: 'S.20', grp: 'At the wildlife park', en: 'parrot', de: 'Papagei', ex: 'The [parrot] is blue and yellow.' },
      { id: 'u2-giraffe', sec: 'S.20', grp: 'At the wildlife park', en: 'giraffe', de: 'Giraffe', ex: "There's a big [giraffe]." },
      { id: 'u2-penguin', sec: 'S.20', grp: 'At the wildlife park', en: 'penguin', de: 'Pinguin', ex: "Let's go and feed the [penguin]s." },
      { id: 'u2-lion', sec: 'S.20', grp: 'At the wildlife park', en: 'lion', de: 'Löwe', ex: 'The [lion] is big.' },
      { id: 'u2-in', sec: 'S.20', grp: 'Prepositions of place', en: 'in', de: 'in, im', hint: 'wie in: Der Papagei ist im Auto.', ex: 'The parrot is [in] the car.' },

      // ---- WB S. 21: MORE Words and Phrases ----
      { id: 'u2-zoo', sec: '', en: 'zoo', de: 'Zoo', ex: 'There are many animals in the [zoo].' },

      { id: 'u2-beautiful', sec: '1', en: 'beautiful', de: 'schön, hübsch', ex: "The parrot is blue and yellow. It's [beautiful].", tip: 'Schwieriges Wort: b-e-a-u-t-i-f-u-l.', syn: ['u3-pretty'] },
      { id: 'u2-behind', sec: '1', en: 'behind', de: 'hinter', ex: 'The chair is [behind] the desk.', tip: 'Gegenteil: in front of' },
      { id: 'u2-big', sec: '1', en: 'big', de: 'groß', hint: 'Tier oder Sache', ex: "There's a [big] giraffe.", tip: 'Gegenteil: small. Eine große Person ist tall.', syn: ['u3-tall'] },
      { id: 'u2-infrontof', sec: '1', en: 'in front of', de: 'vor', hint: 'Ort, z. B. vor dem Baum', ex: 'The tree is [in front of] you.', tip: 'Gegenteil: behind' },
      { id: 'u2-nextto', sec: '1', en: 'next to', de: 'neben', ex: 'The parrot is [next to] the monkeys.' },
      { id: 'u2-now', sec: '1', en: 'now', de: 'jetzt', ex: 'Where is it [now]?' },
      { id: 'u2-on', sec: '1', en: 'on', de: 'auf', ex: 'Look! The parrot is [on] Buddy now.' },
      { id: 'u2-thereis', sec: '1', en: "there is (there's)", de: 'es gibt, da ist', hint: 'eins', alt: ['there is', "there's"], main: 'there is', say: 'there is', ex: "[There's] a book on my desk." },
      { id: 'u2-thereare', sec: '1', en: 'there are', de: 'es gibt, da sind', hint: 'mehrere', ex: '[There are] three books on my desk.' },
      { id: 'u2-tree', sec: '1', en: 'tree', de: 'Baum', ex: 'The monkeys are behind the [tree].' },
      { id: 'u2-under', sec: '1', en: 'under', de: 'unter', ex: "There's a book [under] my desk." },
      { id: 'u2-whatisit', sec: '1', en: 'What is it?', de: 'Was ist los?', hint: 'wörtlich: Was ist es?', alt: ['what is it'], syn: ['u4-happening'] },
      { id: 'u2-where', sec: '1', en: 'where', de: 'wo', ex: '[Where] is it?' },

      { id: 'u2-small', sec: '2', en: 'small', de: 'klein', hint: 'Tier oder Sache', ex: "The monkey isn't big. It's [small].", tip: 'Gegenteil: big. Eine kleine Person ist short.' },

      { id: 'u2-adult', sec: '4', en: 'adult', de: 'Erwachsene/r', ex: '[Adult]s are £14.40.' },
      { id: 'u2-at', sec: '4', en: 'at', de: 'bei; an; hier: in', hint: 'wie in: Die Kinder sind im Zoo.', ex: 'The children are [at] the zoo.' },
      { id: 'u2-bring', sec: '4', en: 'to bring', de: '(mit-)bringen', ex: 'Can I [bring] my dog, Buddy?' },
      { id: 'u2-but', sec: '4', en: 'but', de: 'aber', ex: 'Dogs are welcome. [But] they can’t run around.' },
      { id: 'u2-feed', sec: '4', en: 'to feed', de: 'füttern', ex: "Let's go and [feed] the penguins." },
      { id: 'u2-guide', sec: '4', en: 'guide', de: '(Reise-)Führer/in', ex: 'Listen to the [guide].' },
      { id: 'u2-runaround', sec: '4', en: 'to run around', de: 'herumlaufen', ex: "Dogs are welcome, but they can't [run around]." },
      { id: 'u2-train', sec: '4', en: 'train', de: 'Zug', ex: "Let's go on a [train]." },
      { id: 'u2-to', sec: '4', en: 'to', de: 'zu; bis; vor; hier: in', hint: 'wie in: Willkommen im Wildpark!', ex: 'Welcome [to] the wildlife park!', nohear: true },
      { id: 'u2-welcome', sec: '4', en: 'welcome', de: 'willkommen', ex: '[Welcome] to London.' },

      { id: 'u2-from', sec: '6', en: 'from', de: 'aus', ex: 'They are [from] California.' },
      { id: 'u2-year', sec: '6', en: 'year', de: 'Jahr; Jahrgangsstufe', ex: "I'm in [Year] 7." },

      { id: 'u2-he', sec: '7', en: 'he', de: 'er', ex: '[He] likes animals.' },
      { id: 'u2-she', sec: '7', en: 'she', de: 'sie', hint: 'eine Person, z. B. Sue', ex: '[She] is from England.' },
      { id: 'u2-talk', sec: '7', en: 'to talk', de: 'sprechen, sich unterhalten', ex: '[Talk] about the boys and girls.', syn: ['u1-speak'] },
      { id: 'u2-they', sec: '7', en: 'they', de: 'sie', hint: 'mehrere', ex: 'Rahim and Sue are 11. [They] are from Manchester.' },
      { id: 'u2-we', sec: '7', en: 'we', de: 'wir', ex: "[We]'re Sophie and John." },

      { id: 'u2-for', sec: '9', en: 'for', de: 'für', ex: "Here's a chant [for] you.", nohear: true },
      { id: 'u2-happy', sec: '9', en: 'happy', de: 'glücklich, fröhlich; zufrieden', ex: 'Buddy is [happy].' },
      { id: 'u2-letout', sec: '9', en: 'to let somebody out', de: 'jemanden herauslassen', alt: ['to let somebody out', 'to let someone out'], ex: '[Let] us out!' },
      { id: 'u2-us', sec: '9', en: 'us', de: 'uns', ex: 'Can you see [us]?' },

      { id: 'u2-car', sec: '10', en: 'car', de: 'Auto', ex: 'The parrot is in the [car].' },

      { id: 'u2-atlast', sec: 'S1', en: 'At last.', de: 'Endlich.', alt: ['at last'] },
      { id: 'u2-strange', sec: 'S1', en: 'How strange!', de: 'Wie komisch!', alt: ['how strange'] },
      { id: 'u2-letmesee', sec: 'S1', en: 'Let me see.', de: 'Lass mich mal schauen.', alt: ['let me see'] },
      { id: 'u2-stone', sec: 'S1', en: 'stone', de: 'Stein', ex: 'Colour your [stone].' }
    ]
  },
  {
    id: 'u3',
    title: 'Unit 3',
    source: 'WB Seite 22–23, 29–30',
    // Nie am selben Tag neu: Einzahl/Mehrzahl und Reimpaare (foot/tooth, feet/teeth), ear/eye, Gegensätze, die zwei short
    apart: [
      ['u3-tooth', 'u3-teeth'],
      ['u3-foot', 'u3-feet'],
      ['u3-teeth', 'u3-feet'],
      ['u3-tooth', 'u3-foot'],
      ['u3-ear', 'u3-eye'],
      ['u3-tall', 'u3-short'],
      ['u3-long', 'u3-shorthair'],
      ['u3-short', 'u3-shorthair'],
      ['u3-tall', 'u3-long'],
      ['u3-rightarm', 'u3-leftarm'],
      ['u3-his', 'u3-him'],
      ['u3-true', 'u3-wrong'],             // wahr – falsch
      ['u3-true', 'u3-real'],              // wahr – echt
      ['u3-scared', 'u3-tired']            // beide mit I am …, beide auf -red
    ],
    words: [
      // ---- WB S. 22, Üb. 1: Parts of the body (Wortgitter: leg + 12 Wörter; hier von Kopf bis Fuß) ----
      { id: 'u3-hair', sec: 'S.22', grp: 'Parts of the body', en: 'hair', de: 'Haare', bad: ['hairs'], ex: 'My [hair] is brown.', tip: 'hair heißt schon „Haare“ – ohne s: My hair is brown.' },
      { id: 'u3-ear', sec: 'S.22', grp: 'Parts of the body', en: 'ear', de: 'Ohr', ex: 'The parrot is next to my [ear].', tip: 'In hear (hören) steckt ear (Ohr).' },
      { id: 'u3-eye', sec: 'S.22', grp: 'Parts of the body', en: 'eye', de: 'Auge', ex: 'Close your [eye]s.', tip: 'e-y-e: vorne und hinten ein e. Es klingt wie I.', nohear: true },
      { id: 'u3-nose', sec: 'S.22', grp: 'Parts of the body', en: 'nose', de: 'Nase', ex: 'Look! The frog is on my [nose].', tip: 'Mit e am Ende: nose.' },
      { id: 'u3-mouth', sec: 'S.22', grp: 'Parts of the body', en: 'mouth', de: 'Mund', ex: 'Open your [mouth], please.', tip: 'mouth (Mund) endet mit th – mouse ist die Maus.' },
      { id: 'u3-tooth', sec: 'S.22', grp: 'Parts of the body', en: 'tooth', de: 'Zahn', ex: "Look! There's a [tooth] on my desk.", tip: 'Mehrzahl: teeth – aus oo wird ee.' },
      { id: 'u3-teeth', sec: 'S.22', grp: 'Parts of the body', en: 'teeth', de: 'Zähne', bad: ['teeths'], ex: 'Clean your [teeth].', tip: 'Einzahl: tooth. teeth ist schon die Mehrzahl – kein s dazu.' },
      { id: 'u3-beard', sec: 'S.22', grp: 'Parts of the body', en: 'beard', de: 'Bart', ex: 'The [beard] is black.', tip: 'In beard steckt bear (Bär) + d.' },
      { id: 'u3-shoulder', sec: 'S.22', grp: 'Parts of the body', en: 'shoulder', de: 'Schulter', ex: 'The parrot is on my [shoulder].', tip: 'sh-ou-l-d-e-r: mit ou und mit d.' },
      { id: 'u3-arm', sec: 'S.22', grp: 'Parts of the body', en: 'arm', de: 'Arm', ex: 'The monkey is on my [arm].', tip: 'Wie im Deutschen, aber klein geschrieben: arm.' },
      { id: 'u3-leg', sec: 'S.22', grp: 'Parts of the body', en: 'leg', de: 'Bein', ex: 'The dog is next to my [leg].' },
      { id: 'u3-foot', sec: 'S.22', grp: 'Parts of the body', en: 'foot', de: 'Fuß', ex: 'My [foot] is in the shoe.', tip: 'Mehrzahl: feet – aus oo wird ee, wie bei tooth – teeth.' },
      { id: 'u3-feet', sec: 'S.22', grp: 'Parts of the body', en: 'feet', de: 'Füße', bad: ['feets'], ex: 'My socks are on my [feet].', tip: 'Einzahl: foot. feet ist schon die Mehrzahl – kein s dazu.' },
      // fingers: nur in Üb. 4 (S. 23), nicht im Wortgitter
      { id: 'u3-finger', sec: 'S.23', grp: 'Parts of the body', en: 'finger', de: 'Finger', alt: ['finger', 'fingers'], ex: 'How many [finger]s can you see?', tip: 'Wie im Deutschen, aber klein geschrieben: finger.' },

      // ---- WB S. 22, Üb. 2: Pirates (Wortschlange; Reihenfolge wie die Nummern im Bild 1–6) ----
      { id: 'u3-pirate', sec: 'S.22', grp: 'Pirates', en: 'pirate', de: 'Pirat/in', ex: 'The [pirate] is on the ship.', tip: 'Mit e am Ende: pirate.' },
      { id: 'u3-hook', sec: 'S.22', grp: 'Pirates', en: 'hook', de: 'Haken', ex: 'The [hook] is grey.', tip: 'oo wie in book: hook.' },
      { id: 'u3-sea', sec: 'S.22', grp: 'Pirates', en: 'sea', de: 'Meer', ex: 'There are many fish in the [sea].', tip: 'sea (Meer) klingt genauso wie see (sehen).', nohear: true },
      { id: 'u3-woodenleg', sec: 'S.22', grp: 'Pirates', en: 'wooden leg', de: 'Holzbein', ex: 'The [wooden leg] is brown.', tip: 'Zwei Wörter: wooden (aus Holz) + leg (Bein).' },
      { id: 'u3-treasure', sec: 'S.22', grp: 'Pirates', en: 'treasure', de: 'Schatz', ex: 'The [treasure] is under the tree.', tip: 'Schwieriges Wort: t-r-e-a-s-u-r-e.' },
      { id: 'u3-ship', sec: 'S.22', grp: 'Pirates', en: 'ship', de: 'Schiff', ex: 'The pirates are on the [ship].', tip: 'ship (Schiff) mit i – sheep (Schaf) mit ee.' },

      // ---- WB S. 23, Üb. 3 und 5: big, small, tall, short, long, short (big und small: siehe Unit 2) ----
      { id: 'u3-tall', sec: 'S.23', grp: 'Tall or short?', en: 'tall', de: 'groß', hint: 'Person oder Giraffe', ex: 'The pirate is [tall].', tip: 'Eine große Person ist tall. Gegenteil: short.' },
      { id: 'u3-short', sec: 'S.23', grp: 'Tall or short?', en: 'short', de: 'klein', hint: 'Person oder Giraffe', ex: "The pirate isn't tall. He's [short].", tip: 'Eine kleine Person ist short. Gegenteil: tall.' },
      { id: 'u3-long', sec: 'S.23', grp: 'Tall or short?', en: 'long', de: 'lang', ex: 'The beard is [long].', tip: 'Haare und Bart sind long – eine große Person ist tall. Gegenteil: short.' },
      { id: 'u3-shorthair', sec: 'S.23', grp: 'Tall or short?', en: 'short', de: 'kurz', ex: 'My hair is [short].', tip: 'Gegenteil: long. short heißt auch klein – bei einer Person.' },

      // ---- WB S. 29: Word file „The body“ (alles andere von dieser Seite ist schon in der App) ----
      { id: 'u3-body', sec: 'S.29', grp: 'The body', en: 'body', de: 'Körper', ex: 'The monster has got a big [body].' },                    // eigener Satz
      { id: 'u3-rightarm', sec: 'S.29', grp: 'The body', en: 'right arm', de: 'rechter Arm', ex: 'The parrot is on his [right arm].', tip: 'right = rechts. Das gh spricht man nicht, wie bei light.' },   // eigener Satz
      { id: 'u3-leftarm', sec: 'S.29', grp: 'The body', en: 'left arm', de: 'linker Arm', ex: 'He has got a hook on his [left arm].', tip: 'left = links. Gegenteil: right.' },   // eigener Satz

      // ---- WB S. 30: MORE Words and Phrases ----
      { id: 'u3-also', sec: 'S.30', grp: 'Übung 1', en: 'also', de: 'auch', hint: '4 Buchstaben', ex: 'Tamara is [also] a pirate.', tip: 'Achtung: also heißt im Englischen „auch“.' },
      { id: 'u3-famous', sec: 'S.30', grp: 'Übung 1', en: 'famous', de: 'berühmt', ex: 'Greybeard is a [famous] pirate.', tip: 'Hinten -ous, wie bei nervous: fam-ous.' },
      { id: 'u3-him', sec: 'S.30', grp: 'Übung 1', en: 'him', de: 'ihm/ihn', ex: 'Peter is nice. We like [him].', tip: 'he = er, him = ihm oder ihn, his = sein.' },
      { id: 'u3-his', sec: 'S.30', grp: 'Übung 1', en: 'his', de: 'sein/e', hint: 'gehört einem Buben oder Mann', ex: '[His] pirate name is Blackbeard.', tip: "his = sein/e, he's = er ist." },
      { id: 'u3-scared', sec: 'S.30', grp: 'Übung 1', en: 'to be scared (of)', de: 'Angst haben (vor)', hint: 'mit to be', alt: ['to be scared of', 'to be scared'], main: 'to be scared of', say: 'to be scared of', ex: 'The kids are [scared of] the ship.', tip: 'Ich habe Angst = I am scared. Mit am, nicht mit have.' },
      { id: 'u3-very', sec: 'S.30', grp: 'Übung 1', en: 'very', de: 'sehr', ex: 'They are [very] scared.', tip: 'Nur ein r: very.' },
      { id: 'u3-strong', sec: 'S.30', grp: 'Übung 3', en: 'strong', de: 'stark, kräftig', ex: "Greybeard hasn't got a [strong] left leg." },
      { id: 'u3-captain', sec: 'S.30', grp: 'Übung 4', en: 'captain', de: 'Kapitän', ex: 'The [captain] has got a blue ship.', tip: 'Englisch mit c und hinten -ain: capt-ain.' },
      // Beispielsatz ohne Lücke: Im Lückentext würde „I has got“ sonst als richtig gelten. Die Person übt das Thema havegot.
      { id: 'u3-havegot', sec: 'S.30', grp: 'Übung 4', en: 'have got / has got', de: 'haben', hint: 'zwei Wörter, mit got', alt: ['have got', 'has got', 'have got / has got', 'have got/has got', 'have got has got', 'to have got'], main: 'have got', say: 'have got', ex: 'I have got brown hair. Tamara has got red hair.', tip: 'I, you, we, they: have got. Bei he, she, it: has got.' },
      { id: 'u3-pretty', sec: 'S.30', grp: 'Übung 5', en: 'pretty', de: 'hübsch', syn: ['u2-beautiful'], ex: 'Polly is a [pretty] pirate.', tip: 'Mit tt: pretty.' },
      { id: 'u3-purple', sec: 'S.30', grp: 'Übung 5', en: 'purple', de: 'violett, lila', ex: 'She has got [purple] hair.', tip: 'Hinten -le: purp-le.' },
      { id: 'u3-alotof', sec: 'S.30', grp: 'Übung 6', en: 'a lot of / lots of', de: 'viel/e', hint: '2 oder 3 Wörter', alt: ['a lot of', 'lots of', 'a lot of / lots of', 'a lot of/lots of', 'a lot of lots of'], main: 'a lot of', say: 'a lot of', bad: ['a lots of'], ex: 'She has got [a lot of] books about pirates.', tip: 'Beides ist richtig: a lot of (mit a, ohne s) oder lots of (ohne a, mit s).' },
      { id: 'u3-bed', sec: 'S.30', grp: 'Übung 6', en: 'bed', de: 'Bett', nohear: true, ex: 'Dana is in [bed] now.', tip: 'bed mit e ist das Bett. bad mit a heißt schlecht.' },
      { id: 'u3-dream', sec: 'S.30', grp: 'Übung 6', en: 'dream', de: 'Traum', ex: "It's a [dream]!", tip: 'Mit ea, wie in read: dream.' },
      { id: 'u3-tired', sec: 'S.30', grp: 'Übung 6', en: 'tired', de: 'müde', ex: 'Dana is in bed. She is [tired].', tip: 'Zuerst i, dann re: ti-red.' },
      { id: 'u3-guess', sec: 'S.30', grp: 'Übung 8', en: 'to guess', de: 'raten', ex: 'Listen and [guess] the pirate.', tip: 'Nach dem g kommt ein u, hinten ss: g-u-e-s-s.' },
      { id: 'u3-yourturn', sec: 'S.30', grp: 'Übung 8', en: "It's your turn.", de: 'Du bist an der Reihe.', alt: ["it's your turn", 'it is your turn'], tip: "It's = It is, mit Apostroph. your = dein, ohne Apostroph." },
      { id: 'u3-brother', sec: 'S.30', grp: 'Übung 11', en: 'brother', de: 'Bruder', ex: "Fred is Frank's [brother].", tip: 'In der Mitte th: bro-th-er.' },
      { id: 'u3-blonde', sec: 'S.30', grp: 'Übung 11', en: 'blonde', de: 'blond', ex: 'He has got [blonde] hair.', tip: 'Mit e am Ende: blonde.' },
      { id: 'u3-real', sec: 'S.30', grp: 'Übung 11', en: 'real', de: 'echt; wirklich', ex: "His left leg isn't [real]. It's wooden.", tip: 'Mit ea: real.' },
      { id: 'u3-wrong', sec: 'S.30', grp: 'Übung 11', en: 'wrong', de: 'falsch, nicht in Ordnung', hint: 'nicht false', ex: "Say what's [wrong].", tip: 'Das w am Anfang spricht man nicht: wrong, wie bei write.' },
      { id: 'u3-goodidea', sec: 'S.30', grp: 'Abschnitt T1', en: 'Good idea.', de: 'Gute Idee.', bad: ['good idee'], tip: 'Englisch mit a am Ende: idea.' },
      { id: 'u3-true', sec: 'S.30', grp: 'Abschnitt T1', en: 'true', de: 'wahr', ex: 'Is it [true]?', tip: 'Hinten -ue: true. tree mit ee ist der Baum.' }
    ]
  },
  {
    id: 'u4',
    title: 'Unit 4',
    source: 'WB Seite 38–39',
    apart: [
      ['u4-angry', 'u4-mad'],              // beide wütend
      ['u4-angry', 'u4-hungry'],
      ['u4-bad', 'u4-mad', 'u4-sad'],
      ['u4-bad', 'u3-bed'],
      ['u4-hot', 'u4-cold'],
      ['u4-excited', 'u4-nervous'],        // aufgeregt – nervös
      ['u4-asleep', 'u4-gotosleep'],
      ['u4-home', 'u4-homework', 'u4-room'],
      ['u4-tomorrow', 'u4-morning'],       // morgen – Morgen
      ['u4-after', 'u4-afternoon'],
      ['u4-after', 'u4-next'],             // nach – nächster
      ['u4-evening', 'u4-night'],
      ['u4-life', 'u4-dayinlife'],
      ['u4-fun', 'u4-sun'],
      ['u4-early', 'u4-dontbelate'],       // früh – zu spät
      ['u4-goaway', 'u4-letgo'],
      ['u4-itsme', 'u4-nogood'],           // It's …
      ['u4-itsme', 'u3-yourturn'],
      ['u4d-tue', 'u4d-thu'],
      ['u4d-sat', 'u4d-sun']
    ],
    words: [
      // ---- WB S. 38: Word file „Feelings“ (dazu happy, scared, tired: gibt es schon) ----
      { id: 'u4-cold', sec: 'S.38', grp: 'Feelings', en: 'cold', de: 'kalt', ex: 'Are you [cold]?', tip: 'Mir ist kalt = I am cold.' },
      { id: 'u4-angry', sec: 'S.38', grp: 'Feelings', en: 'angry', de: 'wütend', hint: '5 Buchstaben', syn: ['u4-mad'], ex: "They aren't [angry].", tip: 'angry und mad heißen beide wütend. hungry (hungrig) schreibt man mit h und u.' },
      { id: 'u4-hot', sec: 'S.38', grp: 'Feelings', en: 'hot', de: 'heiß', ex: 'On Monday evening I play football. I am [hot].', tip: 'Mir ist heiß = I am hot.' },
      { id: 'u4-excited', sec: 'S.38', grp: 'Feelings', en: 'excited', de: 'aufgeregt', hint: 'du freust dich schon sehr', ex: "You aren't [excited].", tip: 'Mit xc: e-xc-ited.' },
      { id: 'u4-sad', sec: 'S.38', grp: 'Feelings', en: 'sad', de: 'traurig', ex: "I'm not happy. I'm [sad].", tip: 'Gegenteil: happy.' },   // eigener Satz
      { id: 'u4-bored', sec: 'S.38', grp: 'Feelings', en: 'bored', de: 'gelangweilt', nohear: true, ex: "It isn't fun. I'm [bored].", tip: 'Mir ist langweilig = I am bored. Klingt wie board (Tafel).' },   // eigener Satz
      { id: 'u4-hungry', sec: 'S.38', grp: 'Feelings', en: 'hungry', de: 'hungrig', ex: "It's lunchtime. He's [hungry].", tip: 'Mit h und u, hinten y: hungry.' },
      { id: 'u4-nervous', sec: 'S.38', grp: 'Feelings', en: 'nervous', de: 'nervös', ex: 'On the big day, Mike is [nervous].', tip: 'Hinten -ous, wie bei famous: nerv-ous.' },
      { id: 'u4-proud', sec: 'S.38', grp: 'Feelings', en: 'proud', de: 'stolz', ex: 'His mum is very [proud].', tip: 'Mit ou und mit d am Ende: proud.' },   // eigener Satz

      // ---- WB S. 38: Word file „Times of the day“ (dazu lunchtime: WB S. 39) ----
      { id: 'u4-morning', sec: 'S.38', grp: 'Times of the day', en: 'morning', de: 'Morgen, Vormittag', hint: 'Tageszeit', ex: "On Tuesday [morning] I'm tired.", tip: 'morning ist die Tageszeit, tomorrow ist der Tag nach heute.' },   // eigener Satz
      { id: 'u4-afternoon', sec: 'S.38', grp: 'Times of the day', en: 'afternoon', de: 'Nachmittag', ex: 'On Saturday [afternoon] I meet my friends.', tip: 'after + noon, hinten mit oo: afternoon.' },   // eigener Satz
      { id: 'u4-evening', sec: 'S.38', grp: 'Times of the day', en: 'evening', de: 'Abend', ex: 'On Monday [evening] I play football.', tip: 'Vorne mit e, in der Mitte noch eins: ev-e-ning.' },
      { id: 'u4-night', sec: 'S.38', grp: 'Times of the day', en: 'night', de: 'Nacht', ex: "It's [night]. He's asleep.", tip: 'Das gh spricht man nicht: night, wie bei light.' },   // eigener Satz

      // ---- WB S. 38: Word file „Days of the week“ (cap: klein geschrieben ist nur fast richtig) ----
      { id: 'u4d-mon', sec: 'S.38', grp: 'Days of the week', en: 'Monday', de: 'Montag', cap: 'Monday', ex: 'Tomorrow is [Monday].', tip: 'Wochentage schreibt man immer groß: Monday.' },
      { id: 'u4d-tue', sec: 'S.38', grp: 'Days of the week', en: 'Tuesday', de: 'Dienstag', cap: 'Tuesday', bad: ['thuesday', 'tursday'], ex: 'On [Tuesday] I meet my friends.', tip: 'Zuerst u, dann e: Tu-es-day. Ohne h.' },   // eigener Satz
      { id: 'u4d-wed', sec: 'S.38', grp: 'Days of the week', en: 'Wednesday', de: 'Mittwoch', cap: 'Wednesday', ex: "I've got football on [Wednesday].", tip: 'Das erste d hört man nicht: Wed-nes-day.' },   // eigener Satz
      { id: 'u4d-thu', sec: 'S.38', grp: 'Days of the week', en: 'Thursday', de: 'Donnerstag', cap: 'Thursday', bad: ['thuesday', 'tursday'], ex: "[Thursday] and Friday aren't bad.", tip: 'Vorne Th, dann ur: Th-ur-sday.' },
      { id: 'u4d-fri', sec: 'S.38', grp: 'Days of the week', en: 'Friday', de: 'Freitag', cap: 'Friday', ex: "Thursday and [Friday] aren't bad.", tip: 'Fri wie in friend: Friday.' },
      { id: 'u4d-sat', sec: 'S.38', grp: 'Days of the week', en: 'Saturday', de: 'Samstag', cap: 'Saturday', ex: "It's my birthday on [Saturday].", tip: 'In der Mitte ur: Sat-ur-day.' },   // eigener Satz
      { id: 'u4d-sun', sec: 'S.38', grp: 'Days of the week', en: 'Sunday', de: 'Sonntag', cap: 'Sunday', ex: "On [Sunday] he's still in bed.", tip: 'Vorne steckt sun drin: Sun-day.' },   // eigener Satz

      // ---- WB S. 39: MORE Words and Phrases ----
      { id: 'u4-after', sec: 'S.39', grp: 'Übung 3', en: 'after', de: 'nach', hint: 'Zeit, z. B. nach der Schule', ex: '[After] school I meet my friends.', tip: 'nach der Schule = after school, ohne the.' },
      { id: 'u4-day', sec: 'S.39', grp: 'Übung 3', en: 'day', de: 'Tag', ex: 'On the big [day], Mike is nervous.' },
      { id: 'u4-end', sec: 'S.39', grp: 'Übung 3', en: 'end', de: 'Ende', nohear: true, ex: 'At the [end] of the play, Mike is very happy.', tip: 'Englisch ohne e am Schluss: end. and mit a heißt und.' },
      { id: 'u4-fun', sec: 'S.39', grp: 'Übung 3', en: 'fun', de: 'Spaß', ex: "It's great [fun].", tip: "Es macht Spaß = It's fun." },
      { id: 'u4-goaway', sec: 'S.39', grp: 'Übung 3', en: 'Go away!', de: 'Geh weg!', tip: 'away = weg.' },
      { id: 'u4-help', sec: 'S.39', grp: 'Übung 3', en: 'to help', de: 'helfen', ex: 'Let me [help] you.' },
      { id: 'u4-home', sec: 'S.39', grp: 'Übung 3', en: 'home', de: 'zu/nach Hause; Zuhause', alt: ['home', 'at home'], main: 'home', ex: 'Mike is at [home].', tip: 'zu Hause = at home. nach Hause gehen = to go home.' },
      { id: 'u4-nogood', sec: 'S.39', grp: 'Übung 3', en: "It's no good.", de: 'Es hat keinen Zweck.', alt: ["it's no good", 'it is no good'], bad: ["it's not good", 'it is not good'], tip: "Mit no, nicht mit not: It's no good." },
      { id: 'u4-mum', sec: 'S.39', grp: 'Übung 3', en: 'mum', de: 'Mama, Mutti', ex: 'She is his [mum].', tip: 'Britisches Englisch: mum mit u.' },
      { id: 'u4-next', sec: 'S.39', grp: 'Übung 3', en: 'next', de: 'nächster/nächste/nächstes', ex: 'The [next] day.' },
      { id: 'u4-still', sec: 'S.39', grp: 'Übung 3', en: 'still (not)', de: 'immer noch (nicht)', alt: ['still', 'still not'], main: 'still', say: 'still', ex: "It's early. He's [still] in bed.", tip: "Mit ll. Immer noch nicht: Miss Baker still isn't happy." },   // Satz von early: Vor isn't ginge sonst auch „still not“ durch
      { id: 'u4-dayinlife', sec: 'S.39', grp: 'Übung 4', en: 'a day in the life of', de: 'ein Tag im Leben von', bad: ['a day in the live of'], ex: 'The story is about [a day in the life of] Richard.', tip: 'das Leben = life, mit f.' },
      { id: 'u4-asleep', sec: 'S.39', grp: 'Übung 4', en: 'to be asleep', de: 'schlafen', hint: 'schon eingeschlafen sein', bad: ['to be sleep', 'be sleep', 'sleep'], ex: "He's in bed and he's [asleep].", tip: 'Vorne mit a: asleep. Er schläft = He is asleep.' },
      { id: 'u4-early', sec: 'S.39', grp: 'Übung 4', en: 'early', de: 'früh', ex: "It's [early]. He's still in bed.", tip: 'Vorne steckt ear drin: ear-ly.' },
      { id: 'u4-life', sec: 'S.39', grp: 'Übung 4', en: 'life', de: 'Leben', hint: 'Einzahl', bad: ['live', 'lifes'], ex: 'Elephants have a long [life].', tip: 'life mit f. Mehrzahl (im Buch: pl): lives, aus f wird v.' },
      { id: 'u4-lunchtime', sec: 'S.39', grp: 'Übung 4', en: 'lunchtime', de: 'Mittagspause', hint: 'ein Wort', ex: "It's [lunchtime]. He's hungry.", tip: 'Auch als Tageszeit: Mittag = lunchtime. In einem Wort.' },
      { id: 'u4-sun', sec: 'S.39', grp: 'Übung 4', en: 'sun', de: 'Sonne', ex: 'The [sun] is out.', tip: 'sun steckt auch in Sunday und sunglasses.' },
      { id: 'u4-areyouok', sec: 'S.39', grp: 'Übung 6', en: 'Are you OK?', de: "Geht's dir/euch/Ihnen gut?", hint: 'wenn du dir Sorgen machst', alt: ['are you ok', 'are you okay'], tip: 'OK mit zwei großen Buchstaben.' },
      { id: 'u4-homework', sec: 'S.39', grp: 'Übung 6', en: 'homework', de: 'Hausaufgaben', bad: ['homeworks'], ex: 'We have got a lot of [homework] today.', tip: 'homework gibt es nur ohne s (im Buch: no pl = keine Mehrzahl).' },
      { id: 'u4-into', sec: 'S.39', grp: 'Übung 6', en: 'into', de: 'in (... hinein)', hint: 'wie in: Geh in die Klasse hinein!', ex: 'Go [into] the classroom!', tip: 'Ein Wort: into. in = drinnen, into = hinein.' },
      { id: 'u4-ohdear', sec: 'S.39', grp: 'Übung 6', en: 'Oh dear!', de: 'Du meine Güte!', tip: 'In dear steckt ear: d + ear.' },
      { id: 'u4-room', sec: 'S.39', grp: 'Übung 6', en: 'room', de: 'Zimmer, Raum', ex: "There's a rat in our [room].", tip: 'oo wie in zoo: room.' },
      { id: 'u4-why', sec: 'S.39', grp: 'Übung 6', en: 'why', de: 'warum', ex: '[Why] are you tired?', tip: 'Mit wh, wie where und what.' },
      { id: 'u4-bad', sec: 'S.39', grp: 'Übung 8', en: 'bad', de: 'schlecht, böse', hint: 'Gegenteil von gut', nohear: true, ex: "Thursday and Friday aren't [bad].", tip: 'bad mit a heißt schlecht. bed mit e ist das Bett.' },
      { id: 'u4-dontbelate', sec: 'S.39', grp: 'Übung 8', en: "Don't be late.", de: 'Komm(t) nicht zu spät. / Sei(d) pünktlich.', alt: ["don't be late", 'do not be late'], tip: "Don't mit Apostroph. Gegenteil von late: early." },
      { id: 'u4-tomorrow', sec: 'S.39', grp: 'Übung 8', en: 'tomorrow', de: 'morgen', hint: 'der Tag nach heute', ex: '[Tomorrow] is Monday.', tip: 'Ein m, zwei r: to-mor-row.' },
      { id: 'u4-birthday', sec: 'S.39', grp: 'Übung 9', en: 'birthday', de: 'Geburtstag', ex: 'Happy [birthday], David!', tip: 'birth + day, in der Mitte th: birthday.' },
      { id: 'u4-friend', sec: 'S.39', grp: 'Übung 9', en: 'friend', de: 'Freund/Freundin', ex: 'Tom is his [friend].', tip: 'Zuerst i, dann e. Hinten steckt end drin: fri-end.' },
      { id: 'u4-beyourself', sec: 'S.39', grp: 'Übung 11', en: 'Be yourself.', de: 'Sei du selbst.', tip: 'your + self in einem Wort, mit f am Ende.' },
      { id: 'u4-noone', sec: 'S.39', grp: 'Übung 11', en: 'no one else', de: 'niemand anders', hint: '3 Wörter', alt: ['no one else', 'no-one else'], ex: 'Be yourself and [no one else].' },
      { id: 'u4-bottle', sec: 'S.39', grp: 'Übung 12', en: 'bottle', de: 'Flasche', ex: 'The feelings are in the [bottle].', tip: 'Mit tt und hinten -le: bott-le.' },
      // get … back steht im Buch getrennt, darum fehlt in der Lücke nur back
      { id: 'u4-getback', sec: 'S.39', grp: 'Übung 12', en: 'to get back', de: 'zurückholen, zurückbekommen', ex: 'I will get the feelings [back].', tip: 'back = zurück. Im Satz steht das Ding dazwischen: get the feelings back.' },
      { id: 'u4-mad', sec: 'S.39', grp: 'Übung 12', en: 'mad', de: 'wütend, zornig', hint: '3 Buchstaben', syn: ['u4-angry'], ex: 'I am nice, Bob is [mad].', tip: 'mad und angry heißen beide wütend.' },
      { id: 'u4-magic', sec: 'S.39', grp: 'Übung 12', en: 'magic', de: 'magisch', ex: 'This is a [magic] bottle.', tip: 'Englisch mit c am Ende: magic.' },
      { id: 'u4-rob', sec: 'S.39', grp: 'Übung 12', en: 'to rob', de: 'stehlen; ausrauben', hint: 'to + 3 Buchstaben', ex: "I'm a monster and I [rob] feelings.", tip: 'rob und Räuber fangen beide mit r an.' },
      { id: 'u4-break', sec: 'S.39', grp: 'Übung 13', en: 'to break', de: '(zer-)brechen', ex: 'I must [break] the bottle.', tip: 'Mit ea: break.' },
      { id: 'u4-gotosleep', sec: 'S.39', grp: 'Übung 13', en: 'to go to sleep', de: 'schlafen gehen', hint: 'to go to s…', ex: 'Go back to [sleep].', tip: 'Zweimal to: to go to sleep.' },
      { id: 'u4-because', sec: 'S.39', grp: 'Übung 15', en: 'because', de: 'weil', ex: "I'm happy [because] it's the weekend.", tip: 'be + cause, hinten -ause: because.' },
      { id: 'u4-itsme', sec: 'S.39', grp: 'Abschnitt S2', en: "It's me.", de: "Ich bin's.", alt: ["it's me", 'it is me'], tip: "It's mit Apostroph: It is." },
      { id: 'u4-tryit', sec: 'S.39', grp: 'Abschnitt S2', en: 'Try it!', de: 'Versuch es!', tip: 'try mit y.' },
      { id: 'u4-letgo', sec: 'S.39', grp: 'Abschnitt S2', en: 'Let go!', de: 'Lass(t) los!', bad: ['lets go', "let's go"], tip: "Let go! = Lass los! Let's go! heißt etwas anderes: Gehen wir!" },
      { id: 'u4-happening', sec: 'S.39', grp: 'Abschnitt S2', en: "What's happening?", de: 'Was ist (hier) los?', hint: 'es passiert gerade etwas', alt: ["what's happening", 'what is happening', "what's happening here", 'what is happening here'], syn: ['u2-whatisit'], tip: 'Mit pp: happening.' },

      // ---- Zettel vom 14.01.2027, Writing: „On Monday evening I play football.“ ----
      { id: 'u4-football', sec: 'Zettel', grp: 'Aktivität', en: 'to play football', de: 'Fußball spielen', ex: 'On Monday evening I [play football].', tip: 'Am Montag spiele ich … = On Monday I play … Zuerst I, dann play.' }
    ]
  }
];
