/*
  Word Legends – Grammatik-Karten (MORE! 1, Student's Book S. 15, 20, 27 und 36)
  ---------------------------------------------------------------
  Jedes Thema hat eine Regelkarte und mehrere Übungskarten. Die Übungskarten laufen im
  selben Karteikasten wie die Vokabeln. ids NIE ändern – der Fortschritt hängt daran.

  Felder pro Übungskarte:
    id     eindeutig
    q      Satz mit genau einer Lücke: [richtig|auch richtig]. (✓) heißt ja, (✗) heißt nicht – die Vorlesestimme lässt beides weg
    order  statt q: Satz, der aus Wort-Kärtchen gebaut wird
    de     (optional) deutsche Bedeutung oder Arbeitsauftrag
    why    (optional) kurze Begründung nach der Antwort
    opts   (optional) Auswahl beim ersten Kennenlernen (erste Option = richtig)
    pic    (optional) Bild für Präpositionen: [Figur, Gegenstand, Präposition]
    bonus  (optional) kommt erst zum Schluss dran (nicht sicher im Unterricht gewesen)
*/
window.GRAMMAR = [
  {
    id: 'tobe', unit: 'u2', title: 'to be', sub: 'am · is · are', page: 'S.B. S. 20',
    opts: ['am', 'is', 'are'],
    rule: `
      <p>Das Verb <b>sein</b> (ich bin, du bist, er ist …) hat im Englischen drei Formen: <b>am</b>, <b>is</b> und <b>are</b>. Meistens sagt man die Kurzform.</p>
      <table class="gtable">
        <tr><td>I</td><td><b>am</b></td><td>I'm fine.</td></tr>
        <tr><td>you</td><td><b>are</b></td><td>You're nice.</td></tr>
        <tr><td>he</td><td><b>is</b></td><td>He's in class 4A.</td></tr>
        <tr><td>she</td><td><b>is</b></td><td>She's 11.</td></tr>
        <tr><td>it</td><td><b>is</b></td><td>It's yellow.</td></tr>
        <tr><td>we</td><td><b>are</b></td><td>We're from York.</td></tr>
        <tr><td>you</td><td><b>are</b></td><td>You're happy.</td></tr>
        <tr><td>they</td><td><b>are</b></td><td>They're from London.</td></tr>
      </table>
      <p class="gtip">💡 Eine Person oder Sache → <b>is</b>. Mehrere → <b>are</b>. Nur bei <b>I</b> heißt es <b>am</b>.</p>
      <p class="gtip">⚠️ <b>you're</b> (du bist) ≠ <b>your</b> (dein) · <b>they're</b> (sie sind) ≠ <b>their</b> (ihr)</p>`,
    items: [
      { id: 'tb-i', q: 'I [am] fine.', why: 'I → am' },
      { id: 'tb-you', q: 'You [are] nice.', why: 'you → are' },
      { id: 'tb-he', q: 'He [is] in class 4A.', why: 'he → is' },
      { id: 'tb-she', q: 'She [is] 11.', why: 'she → is' },
      { id: 'tb-we', q: 'We [are] from York.', why: 'we → are' },
      { id: 'tb-they', q: 'They [are] from London.', why: 'they → are' },
      { id: 'tb-parrot', q: 'The parrot [is] blue and yellow.', why: 'ein Papagei (it) → is' },
      { id: 'tb-monkeys', q: 'The monkeys [are] behind the tree.', why: 'mehrere Affen (they) → are' },
      { id: 'tb-rahim', q: 'Rahim and Sue [are] 11.', why: 'zwei Personen (they) → are' },
      { id: 'tb-sophie', q: 'Sophie and I [are] in class 1A.', why: 'Sophie and I = we → are' },
      { id: 'tb-s-im', q: "I am fine. → [I'm] fine.", de: 'Kurzform', opts: ["I'm", 'Im', "I'am"], why: "I am = I'm" },
      { id: 'tb-s-youre', q: "You are happy. → [You're] happy.", de: 'Kurzform', opts: ["You're", 'Your', "You's"], why: "you are = you're (your heißt dein!)" },
      { id: 'tb-s-its', q: "It is yellow. → [It's] yellow.", de: 'Kurzform', opts: ["It's", 'Its', "It're"], why: "it is = it's" },
      { id: 'tb-s-theyre', q: "They are from London. → [They're] from London.", de: 'Kurzform', opts: ["They're", 'Their', "They's"], why: "they are = they're (their heißt ihr!)" },
      { id: 'tb-s-hes', q: "He is strong. → [He's] strong.", de: 'Kurzform', opts: ["He's", 'His', "He'is"], why: "he is = he's (his heißt sein!)" },
      { id: 'tb-s-were', q: "We are late. → [We're] late.", de: 'Kurzform', opts: ["We're", 'Were', "We'are"], why: "we are = we're" },
      { id: 'tb-his', q: 'This is Tom. [His] dog is small.', de: 'Sein Hund', opts: ['His', "He's", 'Him'], why: "his = sein, he's = er ist" }
    ]
  },
  {
    id: 'therebe', unit: 'u2', title: 'there is / there are', sub: 'es gibt', page: 'S.B. S. 20',
    opts: ['There is', 'There are'],
    rule: `
      <p>So sagst du, dass etwas da ist (<i>es gibt, da ist, da sind</i>):</p>
      <table class="gtable two">
        <tr><th>eins (Einzahl)</th><th>mehrere (Mehrzahl)</th></tr>
        <tr><td><b>There is</b> a train.</td><td><b>There are</b> two trains.</td></tr>
        <tr><td><b>There is</b> a penguin.</td><td><b>There are</b> two penguins.</td></tr>
      </table>
      <p class="gtip">💡 <b>There's</b> ist die Kurzform von <b>There is</b>: There's a book on my desk.</p>
      <p class="gtip">⚠️ Aufpassen bei den Ausnahmen: five children, three fish, four mice → alles Mehrzahl, also <b>There are</b>!</p>`,
    items: [
      { id: 'th-train', q: "[There is|There's] a train.", why: 'ein Zug → There is' },
      { id: 'th-trains', q: '[There are] two trains.', why: 'zwei Züge → There are' },
      { id: 'th-penguin', q: "[There is|There's] a penguin.", why: 'ein Pinguin → There is' },
      { id: 'th-penguins', q: '[There are] two penguins.', why: 'zwei Pinguine → There are' },
      { id: 'th-book', q: "[There is|There's] a book on my desk.", why: 'ein Buch → There is' },
      { id: 'th-books', q: '[There are] three books on my desk.', why: 'drei Bücher → There are' },
      { id: 'th-animals', q: '[There are] many animals in the zoo.', why: 'viele Tiere → There are' },
      { id: 'th-ruler', q: "In my pencil case [there is|there's] a ruler.", opts: ['there is', 'there are'], why: 'ein Lineal → there is' },
      { id: 'th-pens', q: 'In my pencil case [there are] two pens.', opts: ['there are', 'there is'], why: 'zwei Füller → there are' },
      { id: 'th-children', q: '[There are] five children in the classroom.', why: 'children ist Mehrzahl → There are' },
      { id: 'th-fish', q: '[There are] three fish in the water.', why: 'three fish ist Mehrzahl, auch ohne -s!' },
      { id: 'th-mice', q: '[There are] four mice under the chair.', why: 'mice = Mehrzahl von mouse → There are' }
    ]
  },
  {
    id: 'prep', unit: 'u2', title: 'Prepositions of place', sub: 'Wo ist …?', page: 'S.B. S. 20',
    opts: ['in', 'on', 'under', 'next to', 'behind', 'in front of'],
    ruleScenes: [['frog', 'shoe', 'in', 'in'], ['frog', 'shoe', 'on', 'auf'], ['frog', 'shoe', 'under', 'unter'],
      ['frog', 'shoe', 'next to', 'neben'], ['frog', 'shoe', 'behind', 'hinter'], ['frog', 'shoe', 'in front of', 'vor']],
    rule: `
      <p>So fragst du, wo etwas ist: <b>Where's</b> the frog? – So antwortest du: It's <b>in</b> the shoe.</p>
      <p class="gtip">💡 Eins: <b>Where is …?</b> (Wo ist …?) · Mehrere: <b>Where are …?</b> (Wo sind …?)</p>`,
    items: [
      { id: 'pr-f-in', q: "Where's the frog? – It's [in] the shoe.", pic: ['frog', 'shoe', 'in'] },
      { id: 'pr-f-on', q: "Where's the frog? – It's [on] the shoe.", pic: ['frog', 'shoe', 'on'] },
      { id: 'pr-f-under', q: "Where's the frog? – It's [under] the shoe.", pic: ['frog', 'shoe', 'under'] },
      { id: 'pr-f-next', q: "Where's the frog? – It's [next to] the shoe.", pic: ['frog', 'shoe', 'next to'] },
      { id: 'pr-f-behind', q: "Where's the frog? – It's [behind] the shoe.", pic: ['frog', 'shoe', 'behind'] },
      { id: 'pr-f-front', q: "Where's the frog? – It's [in front of] the shoe.", pic: ['frog', 'shoe', 'in front of'] },
      { id: 'pr-cat-in', q: 'The cat is [in] the box.', pic: ['cat', 'box', 'in'] },
      { id: 'pr-cat-on', q: 'The cat is [on] the box.', pic: ['cat', 'box', 'on'] },
      { id: 'pr-cat-behind', q: 'The cat is [behind] the box.', pic: ['cat', 'box', 'behind'] },
      { id: 'pr-ball-under', q: 'The ball is [under] the chair.', pic: ['ball', 'chair', 'under'] },
      { id: 'pr-ball-next', q: 'The ball is [next to] the chair.', pic: ['ball', 'chair', 'next to'] },
      { id: 'pr-monkey-front', q: 'The monkey is [in front of] the tree.', pic: ['monkey', 'tree', 'in front of'] },
      { id: 'pr-book-bag', q: 'The book is [in] the school bag.', pic: ['book', 'bag', 'in'] },
      { id: 'pr-penguin-stone', q: 'The penguin is [behind] the stone.', pic: ['penguin', 'stone', 'behind'] }
    ]
  },
  {
    id: 'plural', unit: 'u1', title: 'Plural', sub: 'Mehrzahl + Ausnahmen', page: 'S.B. S. 15, 27',
    rule: `
      <p>Die <b>Mehrzahl</b> bildest du meistens mit <b>-s</b>: a dog → 4 dog<b>s</b> · a bear → 7 bear<b>s</b></p>
      <p>Endet das Wort auf <b>Mitlaut + y</b>, wird aus <b>y → ies</b>: a ba<b>by</b> → 8 bab<b>ies</b><br>
      Aber: <b>Selbstlaut + y</b> bekommt nur -s: a b<b>oy</b> → 3 boy<b>s</b></p>
      <p class="gtip">💡 Selbstlaute sind a, e, i, o, u. Alle anderen Buchstaben sind Mitlaute.</p>
      <p><b>Ausnahmen – auswendig lernen:</b></p>
      <table class="gtable two">
        <tr><td>a child</td><td>five <b>children</b></td></tr>
        <tr><td>a fish</td><td>three <b>fish</b></td></tr>
        <tr><td>a sheep</td><td>12 <b>sheep</b></td></tr>
        <tr><td>a foot</td><td>2 <b>feet</b></td></tr>
        <tr><td>a mouse</td><td>7 <b>mice</b></td></tr>
        <tr><td>a tooth</td><td>five <b>teeth</b></td></tr>
        <tr><td>a life</td><td>nine <b>lives</b></td></tr>
      </table>
      <p class="gtip">⭐ Extra, falls ihr sie auch schon hattet: man → <b>men</b> · woman → <b>women</b></p>`,
    items: [
      { id: 'pl-dog', q: 'a dog – 4 [dogs]', opts: ['dogs', 'doges', 'dog'], why: 'einfach -s' },
      { id: 'pl-bear', q: 'a bear – 7 [bears]', opts: ['bears', 'beares', 'bear'], why: 'einfach -s' },
      { id: 'pl-frog', q: 'a frog – 5 [frogs]', opts: ['frogs', 'froges', 'frog'], why: 'einfach -s' },
      { id: 'pl-desk', q: 'a desk – 10 [desks]', opts: ['desks', 'deskes', 'desk'], why: 'einfach -s' },
      { id: 'pl-baby', q: 'a baby – 8 [babies]', opts: ['babies', 'babys', 'babyes'], why: 'Mitlaut b + y → ies' },
      { id: 'pl-boy', q: 'a boy – 3 [boys]', opts: ['boys', 'boies', 'boyes'], why: 'Selbstlaut o + y → nur -s' },
      { id: 'pl-monkey', q: 'a monkey – 2 [monkeys]', opts: ['monkeys', 'monkies', 'monkeyes'], why: 'Selbstlaut e + y → nur -s' },
      { id: 'pl-family', q: 'a family – 2 [families]', de: 'Familie', opts: ['families', 'familys', 'familyes'], why: 'Mitlaut l + y → ies' },
      { id: 'pl-city', q: 'a city – 3 [cities]', de: 'Stadt', opts: ['cities', 'citys', 'cityes'], why: 'Mitlaut t + y → ies' },
      { id: 'pl-day', q: 'a day – 7 [days]', de: 'Tag', opts: ['days', 'daies', 'dayes'], why: 'Selbstlaut a + y → nur -s' },
      { id: 'pl-child', q: 'a child – five [children]', opts: ['children', 'childs', 'childrens'], why: 'Ausnahme: child → children' },
      { id: 'pl-fish', q: 'a fish – three [fish]', opts: ['fish', 'fishs', 'fishies'], why: 'Ausnahme: fish bleibt fish' },
      { id: 'pl-sheep', q: 'a sheep – 12 [sheep]', opts: ['sheep', 'sheeps', 'sheepies'], why: 'Ausnahme: sheep bleibt sheep' },
      { id: 'pl-foot', q: 'a foot – 2 [feet]', opts: ['feet', 'foots', 'feets'], why: 'Ausnahme: foot → feet' },
      { id: 'pl-mouse', q: 'a mouse – 7 [mice]', opts: ['mice', 'mouses', 'mices'], why: 'Ausnahme: mouse → mice' },
      { id: 'pl-s-children', q: 'How many [children] are in the classroom?', de: 'Kinder', opts: ['children', 'childs', 'child'], why: 'Ausnahme: child → children' },
      { id: 'pl-s-mice', q: 'There are two [mice] under the chair.', de: 'Mäuse', opts: ['mice', 'mouses', 'mouse'], why: 'Ausnahme: mouse → mice' },
      { id: 'pl-man', q: 'a man – 2 [men]', opts: ['men', 'mans', 'mens'], why: 'Ausnahme: man → men', bonus: true },
      { id: 'pl-woman', q: 'a woman – 3 [women]', opts: ['women', 'womans', 'womens'], why: 'Ausnahme: woman → women', bonus: true },
      { id: 'pl-tooth', q: 'a tooth – 32 [teeth]', opts: ['teeth', 'tooths', 'teeths'], why: 'Ausnahme: tooth → teeth' },
      // Dazu mit Unit 3 und 4: tooth und foot (S.B. S. 27), life (WB S. 39), birthday
      { id: 'pl-s-teeth', q: 'The pirate has got five [teeth].', de: 'Zähne', opts: ['teeth', 'tooth', 'tooths'], why: 'ein Zahn = tooth, mehrere Zähne = teeth' },
      { id: 'pl-s-tooth', q: 'five teeth – one [tooth]', de: 'ein Zahn', why: 'teeth = Zähne, tooth = Zahn' },
      { id: 'pl-s-feet', q: 'The gorilla has got big [feet].', de: 'Füße', why: 'Ausnahme: foot → feet' },
      { id: 'pl-life', q: 'a life – nine [lives]', de: 'Leben', opts: ['lives', 'lifes', 'life'], why: 'Ausnahme: Aus f wird v: life → lives' },
      { id: 'pl-birthday', q: 'a birthday – two [birthdays]', opts: ['birthdays', 'birthdaies', 'birthdayes'], why: 'Selbstlaut a + y → nur -s' }
    ]
  },
  {
    id: 'questions', unit: 'u1', title: 'Questions', sub: 'Fragen', page: 'S.B. S. 15',
    opts: ['What', 'Where', 'How', 'How many'],
    rule: `
      <p>So fragst du nach dem <b>Namen</b>, der <b>E-Mail-Adresse</b> und wie es jemandem <b>geht</b>:</p>
      <p class="gex">What's your name? – I'm Sue. (I am …)<br>What's your email address? – Can you spell it, please?<br>How are you? – I'm fine, thanks. And you?</p>
      <p>So fragst du, <b>wo</b> etwas ist: <b>Where's</b> the frog? – It's in the shoe.<br>Bei mehreren: <b>Where are</b> the penguins?</p>
      <p>So fragst du, <b>wie viele</b>: <b>How many</b> frogs can you see?</p>
      <p class="gtip">💡 Das Fragewort steht ganz vorne: What …? Where …? How …? How many …?</p>`,
    items: [
      { id: 'q-o-name', order: "What's your name?", de: 'Wie heißt du?' },
      { id: 'q-o-how', order: 'How are you?', de: 'Wie geht es dir?' },
      { id: 'q-o-email', order: "What's your email address?", de: 'Wie lautet deine E-Mail-Adresse?' },
      { id: 'q-o-spell', order: 'Can you spell it, please?', de: 'Kannst du es bitte buchstabieren?' },
      { id: 'q-o-where', order: "Where's the frog?", de: 'Wo ist der Frosch?' },
      { id: 'q-o-howmany', order: 'How many frogs can you see?', de: 'Wie viele Frösche kannst du sehen?' },
      { id: 'q-o-whereare', order: 'Where are the penguins?', de: 'Wo sind die Pinguine?' },
      { id: 'q-g-what', q: "[What]'s your name? – I'm Sue.", why: 'Name → What' },
      { id: 'q-g-how', q: "[How] are you? – I'm fine, thanks.", why: 'Wie geht es dir? → How are you?' },
      { id: 'q-g-where', q: "[Where]'s the frog? – It's in the shoe.", why: 'Wo? → Where' },
      { id: 'q-g-howmany', q: '[How many] frogs can you see? – Five.', why: 'Wie viele? → How many' },
      { id: 'q-g-are', q: "Where [are] the monkeys? – They're behind the tree.", opts: ['are', 'is'], why: 'mehrere Affen → Where are' },
      { id: 'q-g-is', q: "Where [is] my pencil case? – It's in my school bag.", opts: ['is', 'are'], why: 'ein Federpennal → Where is' }
    ]
  },
  {
    id: 'imper', unit: 'u1', title: 'Imperatives', sub: 'Befehlsformen', page: 'S.B. S. 15',
    rule: `
      <p>So sagst du, dass jemand etwas <b>tun soll</b>: Das Verb steht ganz vorne.</p>
      <p class="gex"><b>Stand up!</b> · <b>Open</b> your books! · <b>Close</b> the window! · <b>Take out</b> your books!</p>
      <p>So sagst du, dass jemand etwas <b>nicht tun soll</b>: <b>Don't</b> + Verb (lang: <b>Do not</b> …)</p>
      <p class="gex"><b>Don't</b> stand up! · <b>Don't</b> open your books! · <b>Don't</b> close the window! · <b>Don't</b> speak!</p>
      <p class="gtip">💡 Kein <i>you</i> davor: „Open the door!“ – nicht „You open the door!“</p>`,
    items: [
      { id: 'im-standup', q: '[Stand up]!', de: 'Steh auf!', opts: ['Stand up', "Don't stand up", 'You stand up'], why: 'Verb nach vorne' },
      { id: 'im-dstandup', q: "[Don't stand up|Do not stand up]!", de: 'Steh nicht auf!', opts: ["Don't stand up", 'Not stand up', 'Stand not up'], why: "nicht → Don't + Verb" },
      { id: 'im-open', q: '[Open] your books!', de: 'Öffnet eure Bücher!', opts: ['Open', "Don't open", 'You open'], why: 'Verb nach vorne' },
      { id: 'im-dopen', q: "[Don't open|Do not open] your books!", de: 'Öffnet eure Bücher nicht!', opts: ["Don't open", 'Not open', 'Open not'], why: "nicht → Don't + Verb" },
      { id: 'im-close', q: '[Close] the window!', de: 'Schließ das Fenster!', opts: ['Close', "Don't close", 'You close'], why: 'Verb nach vorne' },
      { id: 'im-dclose', q: "[Don't close|Do not close] the window!", de: 'Schließ das Fenster nicht!', opts: ["Don't close", 'Not close', 'Close not'], why: "nicht → Don't + Verb" },
      { id: 'im-takeout', q: '[Take out] your books!', de: 'Nehmt eure Bücher heraus!', opts: ['Take out', "Don't take out", 'You take out'], why: 'Verb nach vorne' },
      { id: 'im-dspeak', q: "[Don't speak|Do not speak]! Listen.", de: 'Sprich nicht! Hör zu.', opts: ["Don't speak", 'Not speak', 'Speak not'], why: "nicht → Don't + Verb" },
      { id: 'im-t-door', q: "Open the door! → [Don't open|Do not open] the door!", de: 'Mach daraus ein Verbot.', opts: ["Don't open", 'Not open', 'Open not'], why: "Verbot → Don't + Verb" },
      { id: 'im-t-sit', q: "Don't sit down! → [Sit down]!", de: 'Mach daraus eine Aufforderung.', opts: ['Sit down', 'You sit down', 'Do sit'], why: 'Aufforderung → Verb nach vorne' },
      { id: 'im-o-books', order: "Don't open your books!", de: 'Öffnet eure Bücher nicht!' },
      { id: 'im-o-window', order: 'Close the window, please!', de: 'Schließ bitte das Fenster!' }
    ]
  },

  // ================================================================
  // Unit 3 und 4 (S.B. S. 27 und 36). Die ersten drei Karten je Thema sind der Kern.
  // ================================================================
  {
    id: 'havegot', unit: 'u3', title: 'have got', sub: "has got · hasn't got · haven't got", page: 'S.B. S. 27',
    rule: `
      <p>So sagst du, was jemand <b>hat</b> (✓) oder <b>nicht hat</b> (✗):</p>
      <table class="gtable">
        <tr><th>Wer?</th><th>✓</th><th>✗</th></tr>
        <tr><td>I, you, we, they</td><td><b>have got</b></td><td><b>haven't got</b></td></tr>
        <tr><td>he, she, it</td><td><b>has got</b></td><td><b>hasn't got</b></td></tr>
      </table>
      <p class="gex">He<b>'s got</b> a cat. = He has got a cat.<br>They<b>'ve got</b> strong arms. = They have got strong arms.<br>I <b>haven't got</b> blue eyes. = I have not got blue eyes.<br>He <b>hasn't got</b> a dog. = He has not got a dog.</p>
      <p class="gtip">💡 Frag zuerst: <b>Wer?</b> Ein Name, ein Tier, ein Ding (he, she, it) → <b>has</b>. Mehrere oder zwei Namen mit <i>and</i> (they) → <b>have</b>.</p>
      <p class="gtip">⚠️ Was nach <b>got</b> kommt, zählt nicht: Tom <b>hasn't got</b> blue eyes. Zwei Augen, aber nur ein Tom!</p>`,
    items: [
      { id: 'hg-n-it', q: "My dog is small. It [hasn't got|has not got] (✗) long legs.", opts: ["hasn't got", "haven't got", 'has got'], why: "it → hasn't got. Die vielen Beine zählen nicht." },
      { id: 'hg-n-names', q: "Tom and Sue [haven't got|have not got] (✗) a cat.", opts: ["haven't got", "hasn't got", 'have got'], why: "Zwei Namen mit and = they → haven't got" },
      { id: 'hg-n-captain', q: "The captain [hasn't got|has not got] (✗) a ship.", opts: ["hasn't got", "haven't got", 'has got'], why: "ein Kapitän = he → hasn't got" },
      { id: 'hg-p-sue', q: "Sue [has got|'s got] (✓) blonde hair.", why: 'ein Name, Sue = she → has got' },
      { id: 'hg-n-pirates', q: "The pirates [haven't got|have not got] (✗) a ship.", why: "mehrere Piraten = they → haven't got" },
      { id: 'hg-n-i', q: "I [haven't got|have not got] (✗) a beard.", why: "I → haven't got" },
      { id: 'hg-n-tom', q: "Tom [hasn't got|has not got] (✗) blue eyes.", why: "Es geht um Tom = he → hasn't got. Die Augen zählen nicht." },
      { id: 'hg-p-they', q: "They [have got|'ve got] (✓) a lot of books.", why: 'they → have got' },
      { id: 'hg-n-room', q: "My room [hasn't got|has not got] (✗) a window.", why: "ein Zimmer = it → hasn't got" },
      { id: 'hg-n-friends', q: "My friends [haven't got|have not got] (✗) a ball.", why: "mehrere Freunde = they → haven't got" },
      { id: 'hg-n-we', q: "My brother and I [haven't got|have not got] (✗) a dog.", why: "My brother and I = we → haven't got" },
      { id: 'hg-t-hook', q: "She has got a hook. → She [hasn't got|has not got] a hook.", de: 'Schreib das Gegenteil.', why: "has got ↔ hasn't got" },
      { id: 'hg-s-tom', q: "Tom · dog (✗) → [Tom hasn't got a dog|Tom has not got a dog|He hasn't got a dog|He has not got a dog].", de: "Ganzer Satz mit hasn't got oder haven't got.", why: 'Tom = he. Vor dog kommt a.' },
      { id: 'hg-s-they', q: "They · dog (✗) → [They haven't got a dog|They have not got a dog].", de: "Ganzer Satz mit hasn't got oder haven't got.", why: "they → haven't got. Vor dog kommt a." }
    ]
  },
  {
    id: 'havegotq', unit: 'u3', title: 'have got: Fragen', sub: 'Have you got …? · Has he got …?', page: 'S.B. S. 27',
    rule: `
      <p>Bei Fragen springen <b>have</b> und <b>has</b> ganz nach vorne:</p>
      <p class="gex">You have got a dog. → <b>Have</b> you <b>got</b> a dog?<br>He has got a dog. → <b>Has</b> he <b>got</b> a dog?</p>
      <table class="gtable two">
        <tr><td><b>Have</b></td><td>I, you, we, they <b>got</b> …?</td></tr>
        <tr><td><b>Has</b></td><td>he, she, it <b>got</b> …?</td></tr>
      </table>
      <p class="gtip">💡 <b>got</b> springt nicht mit. Es steht hinter der Person: Have you <b>got</b> a pencil?</p>
      <p class="gtip">⚠️ Zwei Namen mit <i>and</i> = they → <b>Have</b> Tom and Sue <b>got</b> a cat?</p>`,
    items: [
      { id: 'hq-you', q: '[Have] you got a dog?', opts: ['Have', 'Has', 'Are'], why: 'you → Have you got …?' },
      { id: 'hq-he', q: '[Has] he got a red hat?', opts: ['Has', 'Have', 'Is'], why: 'he → Has he got …?' },
      { id: 'hq-they', q: '[Have] they got a ship?', opts: ['Have', 'Has', 'Are'], why: 'they → Have they got …?' },
      { id: 'hq-o-brother', order: 'Have you got a brother?', de: 'Hast du einen Bruder?', why: 'Have nach vorne, got bleibt hinter you.' },
      { id: 'hq-sue', q: '[Has] Sue got a parrot?', why: 'Sue = she → Has' },
      { id: 'hq-names', q: '[Have] Tom and Sue got a cat?', why: 'Zwei Namen mit and = they → Have' },
      { id: 'hq-o-captain', order: 'Has the captain got blue eyes?', de: 'Hat der Kapitän blaue Augen?', why: 'ein Kapitän = he → Has … got' },
      { id: 'hq-it', q: 'Look at the dog! [Has] it got a name?', why: 'it → Has it got …?' },
      { id: 'hq-got', q: 'Have you [got] a pencil?', de: 'Hast du einen Bleistift?', why: 'Bei der Frage bleibt got hinter der Person.' },
      { id: 'hq-t-beard', q: 'He has got a beard. → [Has he got] a beard?', de: 'Mach eine Frage daraus.', why: 'has nach vorne: Has he got …?' },
      { id: 'hq-t-treasure', q: 'They have got a treasure. → [Have they got] a treasure?', de: 'Mach eine Frage daraus.', why: 'have nach vorne: Have they got …?' },
      { id: 'hq-t-you', q: 'You have got a tablet. → [Have you got] a tablet?', de: 'Mach eine Frage daraus.', why: 'have nach vorne: Have you got …?' },
      // Kurzantworten mit have got stehen weder auf S. 27 noch am Zettel: nur Zugabe
      { id: 'hq-a-yes', q: 'Have you got a cat, Tom? – Yes, [I have].', opts: ['I have', "I've", 'I am'], why: 'Frage mit Have → Antwort mit have', bonus: true },
      { id: 'hq-a-no', q: "Has Sue got a hook? – No, [she hasn't|she has not].", opts: ["she hasn't", "she isn't", "she haven't"], why: "Frage mit Has → Antwort mit hasn't", bonus: true }
    ]
  },
  {
    id: 'tobeneg', unit: 'u4', title: 'to be + not', sub: "'m not · isn't · aren't", page: 'S.B. S. 36',
    rule: `
      <p>So sagst du, dass etwas <b>nicht</b> so ist (✗): Nach am, is und are kommt <b>not</b>. Meistens nimmt man die Kurzform.</p>
      <table class="gtable">
        <tr><td>I</td><td><b>'m not</b></td><td>I'm not happy.</td></tr>
        <tr><td>you</td><td><b>aren't</b></td><td>You aren't excited.</td></tr>
        <tr><td>he, she, it</td><td><b>isn't</b></td><td>He isn't cold.</td></tr>
        <tr><td>we</td><td><b>aren't</b></td><td>We aren't hungry.</td></tr>
        <tr><td>they</td><td><b>aren't</b></td><td>They aren't angry.</td></tr>
      </table>
      <p class="gtip">💡 I'm not = I am not · isn't = is not · aren't = are not</p>
      <p class="gtip">⚠️ Sein oder haben? Er <b>ist</b> nicht groß: He <b>isn't</b> tall. Er <b>hat</b> keinen Hund: He <b>hasn't got</b> a dog.</p>`,
    items: [
      { id: 'tn-i', q: "[I'm not|I am not] tired.", de: 'Ich bin nicht müde.', opts: ["I'm not", 'I not', "I aren't"], why: "I → I'm not" },
      { id: 'tn-she', q: "She [isn't|is not|'s not] (✗) cold.", opts: ["isn't", "aren't", "hasn't"], why: "she → isn't" },
      { id: 'tn-they', q: "They [aren't|are not|'re not] (✗) hungry.", opts: ["aren't", "isn't", "haven't"], why: "they → aren't" },
      { id: 'tn-names', q: "Tom and Sue [aren't|are not] (✗) at home.", why: "Zwei Namen mit and = they → aren't" },
      { id: 'tn-it', q: "It [isn't|is not|'s not] (✗) my school bag.", why: "it → isn't" },
      { id: 'tn-we', q: "We [aren't|are not|'re not] (✗) scared.", why: "we → aren't" },
      { id: 'tn-hasnt', q: "The pirate [isn't|is not|'s not] (✗) nice.", opts: ["isn't", "hasn't", "aren't"], why: "nett sein → isn't. Nur bei haben heißt es hasn't got." },
      { id: 'tn-hunger', q: "[I'm not|I am not] hungry.", de: 'Ich habe keinen Hunger.', why: "Hunger haben = to be hungry → I'm not hungry." },
      { id: 'tn-you', q: "You [aren't|are not|'re not] (✗) late.", why: "you → aren't" },
      { id: 'tn-t-nervous', q: "He is nervous. → He [isn't|is not|'s not] nervous.", de: 'Schreib das Gegenteil.', why: "is ↔ isn't" },
      { id: 'tn-t-shoes', q: "My shoes are in the box. → My shoes [aren't|are not] in the box.", de: 'Schreib das Gegenteil.', why: "are ↔ aren't" },
      { id: 'tn-o-captain', order: "The captain isn't on the ship.", de: 'Der Kapitän ist nicht auf dem Schiff.', why: "ein Kapitän = he → isn't" }
    ]
  },
  {
    id: 'tobeq', unit: 'u4', title: 'to be: Fragen', sub: 'Am I …? · Are you …? · Is he …?', page: 'S.B. S. 36',
    rule: `
      <p>Bei Fragen springen <b>am</b>, <b>is</b> und <b>are</b> ganz nach vorne, vor die Person:</p>
      <p class="gex">You are happy. → <b>Are</b> you happy?<br>He is happy. → <b>Is</b> he happy?</p>
      <table class="gtable two">
        <tr><td><b>Am</b></td><td>I …?</td></tr>
        <tr><td><b>Are</b></td><td>you, we, they …?</td></tr>
        <tr><td><b>Is</b></td><td>he, she, it …?</td></tr>
      </table>
      <p class="gtip">💡 Zwei Namen mit <i>and</i> = they → <b>Are</b> Tom and Sue happy?</p>
      <p class="gtip">⚠️ Ein Fragewort steht noch weiter vorne: <b>Why are</b> you tired?</p>`,
    items: [
      { id: 'tq-i', q: '[Am] I late?', opts: ['Am', 'Are', 'Is'], why: 'I → Am I …?' },
      { id: 'tq-you', q: '[Are] you hungry?', de: 'Hast du Hunger?', opts: ['Are', 'Have', 'Is'], why: 'Hunger haben = to be hungry → Are you …?' },
      { id: 'tq-she', q: '[Is] she your friend?', opts: ['Is', 'Are', 'Has'], why: 'she → Is she …?' },
      { id: 'tq-names', q: '[Are] Tom and Sue friends?', why: 'Zwei Namen mit and = they → Are' },
      { id: 'tq-treasure', q: '[Is] the treasure real?', why: 'ein Schatz = it → Is' },
      { id: 'tq-o-brother', order: 'Is your brother at home?', de: 'Ist dein Bruder zu Hause?', why: 'Is nach vorne: Is your brother …?' },
      { id: 'tq-o-scared', order: 'Are you scared of the gorilla?', de: 'Hast du Angst vor dem Gorilla?', why: 'Angst haben = to be scared → Are you scared …?' },
      { id: 'tq-why', q: 'Why [are] you sad?', why: 'you → are. Das Fragewort Why steht davor.' },
      { id: 'tq-t-angry', q: 'You are angry. → [Are you] angry?', de: 'Mach eine Frage daraus.', why: 'are nach vorne: Are you …?' },
      { id: 'tq-t-asleep', q: 'He is asleep. → [Is he] asleep?', de: 'Mach eine Frage daraus.', why: 'is nach vorne: Is he …?' },
      { id: 'tq-t-next', q: 'I am next. → [Am I] next?', de: 'Mach eine Frage daraus.', why: 'am nach vorne: Am I …?' },
      { id: 'tq-t-pirates', q: 'The pirates are strong. → [Are the pirates|Are they] strong?', de: 'Mach eine Frage daraus.', why: 'are nach vorne: Are the pirates …?' }
    ]
  },
  {
    id: 'short', unit: 'u4', title: 'Short answers', sub: "Yes, I am. · No, I'm not.", page: 'S.B. S. 36',
    rule: `
      <p>Auf eine Frage mit <b>to be</b> antwortest du kurz, aber mit mehr als nur Yes oder No:</p>
      <table class="gtable">
        <tr><td>Are you …? (du)</td><td>Yes, I <b>am</b>.</td><td>No, I<b>'m not</b>.</td></tr>
        <tr><td>Is he …?</td><td>Yes, he <b>is</b>.</td><td>No, he <b>isn't</b>.</td></tr>
        <tr><td>Is she …?</td><td>Yes, she <b>is</b>.</td><td>No, she <b>isn't</b>.</td></tr>
        <tr><td>Is it …?</td><td>Yes, it <b>is</b>.</td><td>No, it <b>isn't</b>.</td></tr>
        <tr><td>Are you …? (ihr)</td><td>Yes, we <b>are</b>.</td><td>No, we <b>aren't</b>.</td></tr>
        <tr><td>Are they …?</td><td>Yes, they <b>are</b>.</td><td>No, they <b>aren't</b>.</td></tr>
      </table>
      <p class="gtip">⚠️ Nach <b>Yes</b> immer die lange Form, ohne Apostroph: Yes, I <b>am</b>. Die Kurzform gibt es nur nach No.</p>
      <p class="gtip">💡 Aus <b>you</b> in der Frage wird in der Antwort <b>I</b> (du) oder <b>we</b> (ihr). Aus einem Namen wird he oder she, aus einem Ding it.</p>`,
    items: [
      { id: 'sh-y-i', q: 'Are you tired, Tom? – Yes, [I am].', opts: ['I am', "I'm", 'you are'], why: 'Nach Yes immer die lange Form: Yes, I am.' },
      { id: 'sh-n-i', q: "Are you cold, Sue? – No, [I'm not|I am not].", opts: ["I'm not", "you aren't", "I isn't"], why: "Aus you wird I: No, I'm not." },
      { id: 'sh-y-he', q: 'Is Tom your friend? – Yes, [he is].', opts: ['he is', "he's", 'it is'], why: 'Tom = he. Nach Yes die lange Form: Yes, he is.' },
      { id: 'sh-n-she', q: "Is she a pirate? – No, [she isn't|she's not|she is not].", why: "she → No, she isn't." },
      { id: 'sh-n-they', q: "Are they angry? – No, [they aren't|they're not|they are not].", why: "they → No, they aren't." },
      { id: 'sh-y-it', q: 'Is the treasure real? – Yes, [it is].', why: 'Ein Ding = it. Nach Yes die lange Form: Yes, it is.' },
      { id: 'sh-y-we', q: 'Are you and Tom friends? – Yes, [we are].', why: 'you and Tom = ihr → Antwort mit we: Yes, we are.' },
      { id: 'sh-n-he', q: "Is your brother asleep? – No, [he isn't|he's not|he is not].", why: "your brother = he → No, he isn't." },
      { id: 'sh-y-they', q: 'Are the monkeys hungry? – Yes, [they are].', why: 'mehrere Affen = they → Yes, they are.' },
      { id: 'sh-y-she', q: 'Is your mum at home? – Yes, [she is].', why: 'your mum = she → Yes, she is.' },
      { id: 'sh-n-you', q: "Am I late? – No, [you aren't|you're not|you are not].", why: "Aus I wird you: No, you aren't." },
      { id: 'sh-n-we', q: "Are you and Sue bored? – No, [we aren't|we're not|we are not].", why: "you and Sue = ihr → Antwort mit we: No, we aren't." }
    ]
  },
  {
    // Zettel, Writing: Wochentage, Tageszeiten, Aktivitäten, Gefühle. Belegt sind on + Tag (S.B. S. 36) und das Beispiel am Zettel.
    id: 'wann', unit: 'u4', title: 'Wann?', sub: 'On Monday evening I …', page: 'S.B. S. 36',
    rule: `
      <p>So schreibst du über deine Woche: <b>wann</b>, <b>was</b> und <b>wie du dich fühlst</b>.</p>
      <p class="gex"><b>On Monday evening</b> I play football. <b>I am</b> hot.</p>
      <table class="gtable two">
        <tr><td>am Montag</td><td><b>On Monday</b></td></tr>
        <tr><td>am Montagabend</td><td><b>On Monday evening</b></td></tr>
      </table>
      <p class="gtip">💡 Bauplan: <b>On</b> + Tag + Tageszeit + <b>I</b> + was du machst. Danach: <b>I am</b> + Gefühl.</p>
      <p class="gtip">⚠️ Deutsch: Am Montag <b>spiele ich</b>. Englisch: On Monday <b>I play</b>. Zuerst I, dann das Verb!</p>`,
    items: [
      { id: 'wa-on', q: '[On] Monday I play football.', de: 'Am Montag spiele ich Fußball.', opts: ['On', 'In', 'At'], why: 'Vor Wochentagen steht on.' },
      { id: 'wa-iplay', q: 'On Saturday [I play] football.', de: 'Am Samstag spiele ich Fußball.', opts: ['I play', 'play I', 'I plays'], why: 'Zuerst I, dann das Verb: On Saturday I play …' },
      { id: 'wa-evening', q: '[On Friday evening] I meet my friends.', de: 'Am Freitagabend', opts: ['On Friday evening', 'In Friday evening', 'On the Friday evening'], why: 'on + Tag + Tageszeit, ohne the' },
      { id: 'wa-scared', q: "On Sunday night [I am|I'm] scared.", de: 'Ich habe Angst.', opts: ['I am', 'I have', 'I has'], why: 'Gefühle immer mit am: I am scared.' },
      { id: 'wa-hot', q: "On Monday evening I play football. [I am|I'm] hot.", de: 'Mir ist heiß.', why: 'Gefühle immer mit am: I am hot.' },
      { id: 'wa-wed', q: '[On Wednesday] I help my mum.', de: 'Am Mittwoch', why: 'on + Wochentag, der Tag immer groß' },
      { id: 'wa-iread', q: 'On Tuesday evening [I read] a book.', de: 'Am Dienstagabend lese ich ein Buch.', why: 'Zuerst I, dann das Verb: I read' },
      { id: 'wa-thu', q: "I've got football [on] Thursday.", de: 'am Donnerstag', why: 'Auch mitten im Satz: on + Wochentag' },
      { id: 'wa-because', q: "I'm excited [because] it's my birthday on Friday.", de: 'weil', why: 'Mit because sagst du, warum du dich so fühlst.' },
      { id: 'wa-sunday', q: 'Sunday · clean my room → [On Sunday I clean] my room.', de: 'Schreib den Satz. Fang mit dem Tag an.', why: 'on + Tag, dann I und das Verb' },
      // Ohne Wochentag: steht auf keiner Buchseite, die wir haben, darum nur Zugabe
      { id: 'wa-in', q: "[In] the morning I'm tired.", de: 'Am Morgen (ohne Wochentag)', opts: ['In', 'On', 'At'], why: 'Ohne Wochentag: in the morning, in the evening', bonus: true },
      { id: 'wa-at', q: "[At] night I'm asleep.", de: 'In der Nacht', opts: ['At', 'In', 'On'], why: 'at night, ohne the', bonus: true }
    ]
  }
];
