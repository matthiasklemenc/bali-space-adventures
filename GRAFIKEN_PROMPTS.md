# Grafiken für ChatGPT – Bali's Space Adventures

So geht's:
1. Prompt in ChatGPT einfügen, Bild erzeugen.
2. Bild unter dem angegebenen **Dateinamen** speichern:
   - Hintergründe → `Game Assets\backgrounds\`
   - Figuren und Bilderbögen → `Game Assets\`
3. Claude Bescheid geben → Claude stellt frei, baut ein und zeigt eine Vorschau.

Solange ein Bild fehlt, zeigt das Spiel einen gezeichneten Platzhalter (unten links steht „Platzhalter: …“).
Reihenfolge: zuerst **Frankreich** (A + B), dann die Vorgeschichte (C), dann die anderen Länder (D, E).
**Erledigt (02.12.):** Frankreich A1–A5, Taube + Gehen, Biene, Bäcker-Fahrrad, Kai rutscht aus, Kai Salto · Italien: Markusplatz, Tauben Venedig, Tourist. Diese Bilder liegen in `Game Assets\Frankreich` bzw. `Game Assets\Italien` (nicht in `backgrounds`).

---

## Gemeinsamer Anfang für alle Hintergründe

Diesen Absatz immer **vor** den Prompt des einzelnen Hintergrunds setzen:

```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein (z. B. Himmel, Bäume, Wiese), damit man das Bild nahtlos aneinanderreihen kann.
```

---

## A – Frankreich: Hintergründe (Ordner `backgrounds`)

**A1 `fr_paris.png`** – Paris, Eiffelturm
```
Motiv: Ein sonniger Platz in Paris. In der Mitte, etwas weiter hinten, steht gross der Eiffelturm aus braunem Eisen. Davor runde Bäume und hübsche Pariser Häuser mit grauen Dächern. Blauer Himmel mit ein paar Wolken. Unten ein heller, gepflasterter Platz. Keine Tauben.
```

**A2 `fr_bakery.png`** – Bäckerei
```
Motiv: Gemütliches Inneres einer französischen Bäckerei. In der Mitte ein grosser Steinofen mit warmem Feuerschein. An der Wand Holzregale voller Baguettes, Croissants und Brote. Hinten ein Fenster mit Blick auf eine Pariser Strasse. Unten ein Boden aus warmen Holzdielen.
```

**A3 `fr_lavender.png`** – Lavendelfelder von Valensole (scrollt seitlich)
```
Motiv: Lavendelfelder in der Provence (Valensole). Lange lila Lavendelreihen, die nach hinten laufen, dazwischen ein goldgelbes Weizenfeld und in der Ferne sanfte blaue Hügel und ein kleiner Steinbauernhof. Strahlend blauer Himmel. Unten ein heller Feldweg aus Erde, auf dem man laufen kann.
```

**A4 `fr_riviera.png`** – Côte d'Azur
```
Motiv: Hafen an der Côte d'Azur. Bunte Häuser in Pastellfarben mit roten Ziegeldächern am Hang, davor ein tiefblaues Meer mit Segelbooten. Sonniger Himmel. Das Bild darf ruhig voll sein (hier wird Memory gespielt, Karten liegen in der Mitte darüber).
```

**A5 `fr_cannes.png`** – Filmfestival Cannes
```
Motiv: Abend beim Filmfestival in Cannes. Hinten ein grosser, heller Festivalpalast mit Stufen und Scheinwerfern, violetter Abendhimmel. Davor hinter goldenen Absperrungen mit roten Kordeln eine Reihe jubelnder Zuschauer und Fotografen mit Blitzlicht (nur angedeutet, im Hintergrund). Ganz unten ein langer roter Teppich quer durch das ganze Bild, frei.
```

## B – Frankreich: Figuren (Ordner `Game Assets`)

**B1 `Pierre Taube.png`** – die Taube Pierre (Begleiter in Frankreich, auch die Tauben auf dem Platz)
```
Erstelle einen Animations-Bilderbogen im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine freundliche, rundliche Pariser Taube mit grau-blauem Gefieder, schillerndem grünlich-violettem Hals, orangem Schnabel und einer kleinen roten Baskenmütze. Seitenansicht, schaut nach rechts. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: 1. steht ruhig da, 2. pickt mit dem Kopf nach unten, 3. fliegt mit Flügeln oben, 4. fliegt mit Flügeln unten. Keine Schrift, keine Schatten auf dem Boden. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

**B2 `Biene.png`** – Biene für das Lavendelfeld
```
Erstelle einen Animations-Bilderbogen im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine kleine, lustige, rundliche Honigbiene mit gelb-schwarzen Streifen, grossen Augen und durchsichtigen Flügeln. Seitenansicht, schaut nach links. 4 Bilder nebeneinander, gleich gross, mit viel Abstand: der Flügelschlag in 4 Phasen. Keine Schrift. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

---

## C – Vorgeschichte

**C0 – Startbild Aurora 61 (schickt Matt):** Das erste Bild ist im Moment nur ein schmales Hochformat-Stück aus dem Buch. Matt schickt ein eigenes, breites Bild vom Planeten Aurora 61 (Querformat). Speichern als `Game Assets\Story Aurora 61.png` → wird `docs/assets/story/s1_aurora.jpg`.

**C1–C6 – Kai-Bilder:** Die Geschichte passt sich der gewählten Figur an. Für Kai zeigt das Spiel bis dahin auf diesen 6 Seiten „Bild folgt“ (die Buchbilder mit Bali bleiben für Bali). Für alle gilt:

```
Im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), Querformat 16:9. Kai ist ein 6-jähriger Junge mit blonden, schulterlangen Haaren, blauer Kappe, kurzen Hosen, Turnschuhen und Rucksack. Abu ist sein Opa: weisser Bart, Brille, freundliches Lachen, kariertes Hemd mit Hosenträgern. Keine Schrift.
```

| Nr. | Datei in `Game Assets` | Motiv | wird im Spiel |
|---|---|---|---|
| C1 | `Story Kai liest mit Abu.png` | Abu liest Kai und seiner Schwester Bali abends auf dem Sofa aus einem Buch vor, warmes Licht | story/kai/s2_read.jpg |
| C2 | `Story Kamera.png` | Abu gibt Kai lachend seine alte Kamera, Kai freut sich riesig | story/kai/s3_camera.jpg |
| C3 | `Story Weg zum Weltraumbahnhof.png` | Kai läuft mit Rucksack durch einen bunten Blumenweg auf Aurora 61, hinten futuristische Gebäude | story/kai/s4_station.jpg |
| C4 | `Story Weltraumbahnhof.png` | Kai steht von hinten vor einer futuristischen Stadt mit startenden Raketen | story/kai/s5_city.jpg |
| C5 | `Story Raumschiffhalle.png` | Kai steht von hinten in einer hellen Halle voller gelb-weisser Raumschiffe | story/kai/s6_ships.jpg |
| C6 | `Story Cockpit.png` | Kai sitzt im Cockpit und schaut aus dem Fenster ins All, unten die Erde | story/kai/s7_cockpit.jpg |

---

## D – Weitere Länder: Hintergründe (Ordner `backgrounds`)

Immer den **gemeinsamen Anfang** davorsetzen. Kurzbeschreibung reicht, z. B. „Motiv: …“.

### Schweiz
- **`ch_bern.png`** – Motiv: Gemütlicher Souvenirladen in der Berner Altstadt, Holzregale mit Käse, Schokolade, Kuckucksuhren und roten Taschenmessern (Memory – darf voll sein).
- **`ch_hike.png`** – Motiv: Wanderweg auf den Uetliberg, grüne Wiesen, Tannen, unten in der Ferne die Stadt Zürich und der blaue Zürichsee. Unten ein Wanderweg.
- **`ch_snow.png`** – Motiv: Verschneiter Bergpass in den Schweizer Alpen, ein kleines Steinhaus (Hospiz) mit Schweizer Fahne, hohe Schneeberge. Unten flacher Schnee.
- **`ch_fondue.png`** – Motiv: Gemütliche Schweizer Holzstube (Chalet), in der Mitte ein Tisch mit einem grossen Fonduetopf über einer Flamme, karierte Tischdecke, Fenster mit Bergblick. Unten Holzboden.
- **`ch_matterhorn.png`** – Motiv: Das Matterhorn mit Schnee vor blauem Himmel, davor eine grüne Blumenwiese und ein kleiner Bergsee. Unten flache Wiese.

### Italien
- **`it_venice.png`** – Motiv: Venedig, ein Weg entlang eines Kanals, bunte Häuser, eine Gondel auf dem Wasser, kleine Steinbrücken. Unten ein Steinweg am Kanal.
- **`it_sanmarco.png`** – Motiv: Der Markusplatz in Venedig mit dem Markusdom und dem hohen roten Glockenturm. Unten heller Platz (ohne Tauben).
- **`it_pizza.png`** – Motiv: Italienische Pizzeria in Rom, grosser Holzofen mit Feuer, Tomaten und Basilikum auf dem Tresen. Unten Terrakotta-Boden.
- **`it_rome.png`** – Motiv: Das Kolosseum in Rom bei Sonnenschein, Zypressen, blauer Himmel (Memory – darf voll sein).
- **`it_etna.png`** – Motiv: Der Vulkan Ätna auf Sizilien mit einer kleinen Rauchwolke, davor ein Dorf mit roten Dächern und grünen Hügeln. Unten flache Wiese.

### Ägypten
- **`eg_desert.png`** – Motiv: Wüste mit goldenen Sanddünen, hinten die Pyramiden von Gizeh, Palmen. Unten flacher Sand.
- **`eg_pyramid.png`** – Motiv: Inneres der grossen Pyramide, Gang mit Steinwänden voller Hieroglyphen, Fackeln (Memory – darf voll sein).
- **`eg_sphinx.png`** – Motiv: Die Sphinx in der Wüste, dahinter Pyramiden, blauer Himmel. Unten flacher Sand.
- **`eg_nile.png`** – Motiv: Der Nil mit einem weissen Ausflugsschiff, Palmen am Ufer. Unten ein Holzsteg am Wasser.
- **`eg_kings.png`** – Motiv: Tal der Könige bei Luxor, hohe Felswände, ein alter Tempel mit Säulen. Unten flacher Sand.

### Indien
- **`in_holi.png`** – Motiv: Holi-Fest auf einem Platz vor einem indischen Palast, bunte Farbwolken in der Luft, Girlanden (ohne Personen). Unten heller Platz.
- **`in_market.png`** – Motiv: Der Markt Chandni Chowk in Delhi, Stände mit bunten Saris und Gewürzbergen, Wimpelketten (Memory – darf voll sein).
- **`in_street.png`** – Motiv: Indische Gasse mit bunten Häusern, Körben und Tontöpfen. Unten flacher Weg.
- **`in_kitchen.png`** – Motiv: Bunte indische Küche, Töpfe mit Curry, Gewürzschalen, Fenster. Unten Fliesenboden.
- **`in_taj.png`** – Motiv: Der Taj Mahal aus weissem Marmor, davor das lange Wasserbecken und Zypressen. Unten flacher, heller Weg.

---

## E – China, Indonesien, Australien, Hawaii, Mexiko: Hintergründe

Jeder Prompt ist komplett (gemeinsamer Anfang schon drin). Speichern im Länder-Ordner unter `Game Assets\<Land>\` mit genau dem angegebenen Namen – dann findet `tools/make_bg.py` das Bild automatisch.
Unterwasser-Bilder: das Spiel zeichnet Kai, Muscheln, Quallen und (in der Cenote) die Tropfsteine selbst – darum im Bild keine Tiere bzw. Tropfsteine nur weit hinten.

### China

**`Game Assets\China\Background - Chinesische Mauer.png`** (`cn_wall`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Chinesische Mauer schlängelt sich über grüne Berge, mit Wachtürmen aus Stein und Nebel in den Tälern, blauer Himmel mit Wolken. Vorne verläuft der breite, flache Weg oben auf der Mauer quer durch das ganze Bild, mit Zinnen am hinteren Rand. Auf diesem Weg läuft die Spielfigur.
```

**`Game Assets\China\Background - Bambuswald.png`** (`cn_bamboo`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein ruhiger Bambuswald in China mit hohen grünen Bambusstangen, weichem Sonnenlicht und Nebel. In der Mitte, etwas weiter hinten, sitzt eine Panda-Mama mit ihrem Baby und frisst Bambus. Unten ein flacher Waldboden mit Moos.
```

**`Game Assets\China\Background - Markt in Peking.png`** (`cn_beijing`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein bunter Markt in Peking mit roten Laternen, Ständen voller Nudeln, Teigtaschen und Reis, alte chinesische Häuser mit geschwungenen Dächern. Das Bild darf ruhig voll sein.
```

**`Game Assets\China\Background - Neujahrsfest.png`** (`cn_newyear`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Abend beim Chinesischen Neujahrsfest: eine Strasse mit Ketten aus roten Laternen, buntes Feuerwerk am violetten Himmel, chinesische Häuser mit geschwungenen Dächern, weiter hinten ein roter Löwentanz-Drache. Unten ein heller, freier Steinboden.
```

**`Game Assets\China\Background - Halleluja-Berge.png`** (`cn_mountains`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Halleluja-Berge in Zhangjiajie: hohe, schmale Felssäulen mit grünen Bäumen oben drauf, dazwischen Nebel und Wolken, blauer Himmel. Unten eine flache Aussichtsplattform aus hellem Stein.
```

### Indonesien

**`Game Assets\Indonesien\Background - Affenwald Ubud.png`** (`id_monkeys`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Affenwald in Ubud auf Bali: dichter grüner Dschungel, alte moosbewachsene Steinfiguren und Treppen eines Tempels, Lianen, Sonnenstrahlen. Keine Affen. Unten ein flacher Weg aus Steinplatten.
```

**`Game Assets\Indonesien\Background - Bakso-Imbiss.png`** (`id_bakso`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein kleiner, bunter Strassen-Imbiss (Warung) in Indonesien mit Holztheke, grossen dampfenden Suppentöpfen, Schüsseln und Gewürzen, draussen Palmen. Unten ein flacher Holzboden.
```

**`Game Assets\Indonesien\Background - Tempel Uluwatu.png`** (`id_uluwatu`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Weg zum Tempel Uluwatu auf Bali: hohe Klippen über dem tiefblauen Meer, balinesische Tempeltore aus grauem Stein, blühende Frangipani-Bäume. Unten ein heller, flacher Steinweg.
```

**`Game Assets\Indonesien\Background - Raja Ampat unter Wasser.png`** (`id_reef`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser in Raja Ampat: bunte Korallenriffe, klares türkisblaues Wasser, Sonnenstrahlen fallen von der Wasseroberfläche schräg herein. Ganz oben ein schmaler Streifen Wasseroberfläche, ganz unten heller Sandboden mit Korallen. Höchstens ein paar winzige Fischschwärme weit hinten.
```

**`Game Assets\Indonesien\Background - Insel Komodo.png`** (`id_komodo`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Insel Komodo: trockene grüne Hügel, ein Strand mit rosafarbenem Sand, türkises Meer, ein paar Palmen. Keine Tiere. Unten ein flacher Sandweg.
```

### Australien

**`Game Assets\Australien\Background - Outback.png`** (`au_outback`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das rote australische Outback: roter Sand, trockene Büsche, ein paar Eukalyptusbäume, weit hinten der grosse rote Felsen Uluru, blauer Himmel. Unten ein flacher roter Sandweg.
```

**`Game Assets\Australien\Background - Australischer Busch.png`** (`au_animals`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein sonniger australischer Busch mit Eukalyptusbäumen, Felsen und einem kleinen Wasserloch. Das Bild darf ruhig voll sein.
```

**`Game Assets\Australien\Background - Opernhaus Sydney.png`** (`au_opera`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Abend am Hafen von Sydney: das Opernhaus mit seinen weissen Segeldächern leuchtet, dahinter die Harbour Bridge, die Lichter spiegeln sich im Wasser, dunkelblauer Himmel. Unten eine flache Promenade.
```

**`Game Assets\Australien\Background - Grasland.png`** (`au_bush`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Weites australisches Grasland mit Eukalyptusbäumen, roten Felsen und blauem Himmel. Keine Tiere. Unten eine flache Wiese.
```

**`Game Assets\Australien\Background - Great Barrier Reef.png`** (`au_reef`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser am Great Barrier Reef: grosse, bunte Korallen in vielen Farben, klares blaues Wasser, Sonnenstrahlen von oben. Ganz oben ein schmaler Streifen Wasseroberfläche, unten heller Sandboden. Keine Fische.
```

### Hawaii

**`Game Assets\Hawaii\Background - Surfwellen.png`** (`hi_surf`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das Meer vor Hawaii mit grossen türkisen Wellen, weit hinten grüne Berge, ein Strand mit Palmen. Unten ein flacher Streifen Wasser, auf dem die Spielfigur surft.
```

**`Game Assets\Hawaii\Background - Strand Hawaii.png`** (`hi_beach`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein Traumstrand auf Hawaii mit Palmen, Hibiskusblüten, Surfbrettern im Sand und türkisem Meer. Das Bild darf ruhig voll sein.
```

**`Game Assets\Hawaii\Background - Schnorcheln Hawaii.png`** (`hi_snorkel`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser vor Hawaii: schwarze Lavafelsen mit Korallen und Seegras, klares blaues Wasser, Sonnenstrahlen von oben. Ganz oben ein schmaler Streifen Wasseroberfläche, unten heller Sandboden. Keine Tiere.
```

**`Game Assets\Hawaii\Background - Obststand am Strand.png`** (`hi_market`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein kleiner Obststand am Strand von Hawaii mit Ananas, Kokosnüssen, Bananen und Mangos, Palmen, Meer im Hintergrund. Unten flacher Sand.
```

**`Game Assets\Hawaii\Background - Vulkan Kilauea.png`** (`hi_volcano`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Küste vor dem Vulkan Kilauea: glühende Lava fliesst ins Meer, Dampfwolken steigen auf, Abendhimmel in Orange und Violett. Unten ein flacher Strand aus schwarzem Lavasand.
```

### Mexiko

**`Game Assets\Mexiko\Background - Strand von Tulum.png`** (`mx_tulum`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Strand von Tulum in Mexiko: weisser Sand, türkises Meer, Palmen, oben auf der Klippe die alte Maya-Ruine. Unten flacher weisser Sand.
```

**`Game Assets\Mexiko\Background - Mexikanische Küche.png`** (`mx_kitchen`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine bunte mexikanische Küche mit Talavera-Fliesen, auf dem Tisch ein Molcajete aus dunklem Vulkanstein, Tontöpfe, Avocados und Chilis, bunte Papierfähnchen (Papel picado) an der Decke. Unten ein flacher Fliesenboden.
```

**`Game Assets\Mexiko\Background - Cenote unter Wasser.png`** (`mx_cenote`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine Unterwasser-Höhle in einer Cenote: dunkles türkises Wasser, helle Lichtstrahlen fallen durch ein Loch in der Decke, Tropfsteine nur weit hinten. Oben eine felsige Höhlendecke, unten ein flacher, felsiger Boden.
```

**`Game Assets\Mexiko\Background - Día de Muertos.png`** (`mx_muertos`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine Strasse am Abend des Día de Muertos: bunte Papierfähnchen (Papel picado), orange Cempasúchil-Blumen, Kerzen, ein Altar mit Pan de muerto, fröhliche Farben. Das Bild darf ruhig voll sein.
```

**`Game Assets\Mexiko\Background - Wale beobachten.png`** (`mx_whales`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das Meer vor der Küste von Mexiko an einem sonnigen Tag: tiefblaues Wasser, ein kleines Boot mit Menschen weiter hinten, Berge an der Küste in der Ferne. Keine Wale. Unten ruhiges, flaches Meer.
```

---

## F – Neue Figuren (optional, bis dahin zeichnet das Spiel Platzhalter)

Für Kai immer `Game Assets\Kai\KAI Charactersheet 01.png` mit hochladen. Nach dem Speichern Claude Bescheid geben – Claude schneidet aus und trägt die Sprites ein.

**F1 `Game Assets\Hawaii\Kai taucht.png`** – Kai schwimmt/taucht (Raja Ampat, Mantas, Cenote)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche Haare, gleiche Kleidung, gleiche Grösse und gleicher Stil, aber ohne Rucksack und mit einer Taucherbrille und einem Schnorchel. Er schwimmt waagrecht unter Wasser nach rechts, Kopf rechts, Beine links. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Schwimmzyklus: die Beine strampeln und die Arme machen Schwimmbewegungen in 4 Phasen. Keine Schrift, keine Blasen, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

**F2 `Game Assets\Hawaii\Kai surft.png`** – Kai auf dem Surfbrett (Hawaii, Abschnitt 1)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche Haare, gleiche Kleidung, gleiche Grösse und gleicher Stil, aber ohne Rucksack und barfuss. Er steht auf einem gelben Surfbrett und surft nach rechts, Knie leicht gebeugt, Arme zur Seite für das Gleichgewicht, fröhliches Gesicht. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: leicht unterschiedliche Körperhaltungen beim Balancieren (wie eine kleine Wackel-Animation). Das Brett ist in allen 4 Bildern auf derselben Höhe. Kein Wasser, keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur und im Brett darf kein Grün vorkommen.
```

**F3 `Game Assets\Hawaii\Manta.png`** – Mantarochen (gleitet im Hintergrund vorbei)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Ein grosser, freundlicher Mantarochen mit dunkelblauem Rücken, weissem Bauch, breiten Flügeln und langem dünnem Schwanz, sanftes Lächeln. Ansicht von schräg oben, schwimmt nach rechts. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Flügelschlag: Flügel oben, Mitte, unten, Mitte. Keine Schrift, keine Blasen, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Im Tier darf kein Grün vorkommen.
```

**F4 `Game Assets\Mexiko\Krebs.png`** – Krebs am Strand von Tulum (statt Fahrrad)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Ein lustiger roter Strandkrebs mit grossen Scheren und Stielaugen, frecher Blick. Seitenansicht, er krabbelt schnell nach rechts. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Krabbelzyklus mit 4 verschiedenen Beinstellungen, die Scheren schnappen. Alle 4 Bilder stehen auf derselben Höhe. Keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Im Tier darf kein Grün vorkommen.
```

**F5 `Game Assets\Frankreich\Kai duckt sich.png`** – Kai duckt sich vor den Bienen (Lavendelfeld) – ERLEDIGT 04.12. (von Claude über ChatGPT im eingebauten Browser gemacht, Vorlage: KAI Charactersheet 01)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche blonde Haare, gleiche Kleidung (blau-weiss gestreiftes Shirt, blaue Weste, Jeans, blaue Turnschuhe), gleicher brauner Rucksack, gleiche Grösse und gleicher Stil. Seitenansicht, er schaut nach rechts. Er duckt sich schnell, weil über ihm Bienen vorbeifliegen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: 1. steht normal, 2. geht schnell in die Hocke, 3. ganz tief geduckt, Kopf eingezogen, beide Hände schützend über dem Kopf, 4. wie Bild 3, aber blinzelt frech nach oben. Die Füsse stehen in allen 4 Bildern auf derselben Linie. Kein Boden, keine Bienen, keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

Später möglich (jetzt Emojis): Glücksdrachen (China), Affen (Indonesien), Kängurus (Australien) – je stehen/hüpfen/weglaufen wie die Tauben.

---

## G – Frankreich: Souvenirladen (02.12.)

Speichern in `Game Assets\Frankreich\`. 8 Souvenirs (Preis): Baguette-Schlüsselanhänger 5, Postkarte Eiffelturm 6, Lavendelsäckchen 8, Baskenmütze 10, Croissant-Plüschtier 12, Ringel-Shirt 15, Schneekugel Eiffelturm 18, Eiffelturm-Modell 25.

**G1 `Game Assets\Frankreich\Background - Souvenirladen Paris.png`** (`fr_shop`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Holzboden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben, keine Preisschilder.

Motiv: Ein gemütlicher, heller Souvenirladen in Paris. In der Mitte eine hölzerne Verkaufstheke, dahinter ist niemand – hinter der Theke ist eine ruhige, leere Wand, weil dort später eine Verkäuferin hinkommt. Links und rechts von der Theke Holzregale und Tischchen. Darauf stehen gut sichtbar, gross genug und mit Abstand zueinander genau diese 8 Souvenirs, jedes nur einmal: 1. ein kleiner Schlüsselanhänger in Form eines Baguettes, 2. ein Ständer mit Postkarten vom Eiffelturm, 3. ein Korb mit lila Lavendelsäckchen, 4. eine schwarze Baskenmütze auf einem Hutständer, 5. ein Croissant als Plüschtier mit lachendem Gesicht, 6. ein blau-weiss gestreiftes Ringel-Shirt auf einem Kleiderbügel, 7. eine Schneekugel mit dem Eiffelturm darin, 8. ein grosses Modell vom Eiffelturm aus braunem Metall. Im Fenster sieht man in der Ferne den Eiffelturm. Warmes, freundliches Licht.
```

**G2 `Game Assets\Frankreich\Verkäuferin Paris.png`** (Sprite-Sheet, `seller_fr`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine hübsche, freundliche junge Französin, Verkäuferin in einem Souvenirladen in Paris: schwarze Baskenmütze, dunkle Haare, rot-weiss gestreiftes Oberteil, dunkelblaue Schürze, fröhliches Lächeln. Immer ganz von Kopf bis Fuss zu sehen, von vorne, in allen Bildern gleich gross und auf derselben Höhe. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand dazwischen: 1. steht und lächelt, 2. winkt zur Begrüssung, 3. zeigt mit der Hand nach links, 4. zeigt mit der Hand nach rechts, 5. klatscht fröhlich in die Hände, 6. Daumen hoch, 7. reicht mit beiden Händen eine kleine Papiertüte nach vorne, 8. überlegt mit der Hand am Kinn. Keine Theke, keine Möbel, keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

---

## H – Schweiz (02.12.) – alles in `Game Assets\Schweiz\`

Neue Reihenfolge: 1 Uetliberg (Laufen) · 2 Bernhardiner · 3 Käsefondue (NEU: Brot tunken) · 4 Klettern am Eiger (NEU) · 5 Matterhorn (Foto) · dazu Souvenirladen (Verkäufer = Matts Vater in Tracht, Fotos bei ChatGPT mit hochladen).
Souvenirs: Schokolade 5, Postkarte Matterhorn 6, Kuhglocke 8, Käselaib 10, Kuh-Plüschtier 12, Taschenmesser 15, Mini-Alphorn 18, Schweizer Uhr 25.

**H1 `Background - Uetliberg.png`** (`ch_hike`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein (Wiese, Himmel), damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Wanderweg auf dem Uetliberg bei Zürich. Grüne Wiesen mit Blumen, ein paar Tannen, unten in der Ferne die Stadt Zürich und der blaue Zürichsee, ganz hinten schneebedeckte Alpen. Blauer Himmel. Unten verläuft quer durch das ganze Bild ein flacher Wanderweg aus Erde.
```

**H2 `Background - Grosser St. Bernhard.png`** (`ch_snow`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Verschneiter Bergpass in den Schweizer Alpen (Grosser St. Bernhard). In der Mitte, etwas weiter hinten, ein altes Steinhaus (Hospiz) mit einer Schweizer Fahne, daneben ein kleiner zugefrorener Bergsee, hohe Schneeberge, blauer Himmel. Unten flacher, glatter Schnee.
```

Motiv: Gemütliche Schweizer Holzstube (Chalet), in der Mitte ein Tisch mit einem grossen Fonduetopf über einer Flamme, karierte Tischdecke, Fenster mit Bergblick. Unten Holzboden.
- **`ch_matterhorn.png`** – Motiv: Das Matterhorn mit Schnee vor blauem Himmel, davor eine grüne Blumenwiese und ein kleiner Bergsee. Unten flache Wiese.

### Italien
- **`it_venice.png`** – Motiv: Venedig, ein Weg entlang eines Kanals, bunte Häuser, eine Gondel auf dem Wasser, kleine Steinbrücken. Unten ein Steinweg am Kanal.
- **`it_sanmarco.png`** – Motiv: Der Markusplatz in Venedig mit dem Markusdom und dem hohen roten Glockenturm. Unten heller Platz (ohne Tauben).
- **`it_pizza.png`** – Motiv: Italienische Pizzeria in Rom, grosser Holzofen mit Feuer, Tomaten und Basilikum auf dem Tresen. Unten Terrakotta-Boden.
- **`it_rome.png`** – Motiv: Das Kolosseum in Rom bei Sonnenschein, Zypressen, blauer Himmel (Memory – darf voll sein).
- **`it_etna.png`** – Motiv: Der Vulkan Ätna auf Sizilien mit einer kleinen Rauchwolke, davor ein Dorf mit roten Dächern und grünen Hügeln. Unten flache Wiese.

### Ägypten
- **`eg_desert.png`** – Motiv: Wüste mit goldenen Sanddünen, hinten die Pyramiden von Gizeh, Palmen. Unten flacher Sand.
- **`eg_pyramid.png`** – Motiv: Inneres der grossen Pyramide, Gang mit Steinwänden voller Hieroglyphen, Fackeln (Memory – darf voll sein).
- **`eg_sphinx.png`** – Motiv: Die Sphinx in der Wüste, dahinter Pyramiden, blauer Himmel. Unten flacher Sand.
- **`eg_nile.png`** – Motiv: Der Nil mit einem weissen Ausflugsschiff, Palmen am Ufer. Unten ein Holzsteg am Wasser.
- **`eg_kings.png`** – Motiv: Tal der Könige bei Luxor, hohe Felswände, ein alter Tempel mit Säulen. Unten flacher Sand.

### Indien
- **`in_holi.png`** – Motiv: Holi-Fest auf einem Platz vor einem indischen Palast, bunte Farbwolken in der Luft, Girlanden (ohne Personen). Unten heller Platz.
- **`in_market.png`** – Motiv: Der Markt Chandni Chowk in Delhi, Stände mit bunten Saris und Gewürzbergen, Wimpelketten (Memory – darf voll sein).
- **`in_street.png`** – Motiv: Indische Gasse mit bunten Häusern, Körben und Tontöpfen. Unten flacher Weg.
- **`in_kitchen.png`** – Motiv: Bunte indische Küche, Töpfe mit Curry, Gewürzschalen, Fenster. Unten Fliesenboden.
- **`in_taj.png`** – Motiv: Der Taj Mahal aus weissem Marmor, davor das lange Wasserbecken und Zypressen. Unten flacher, heller Weg.

---

## E – China, Indonesien, Australien, Hawaii, Mexiko: Hintergründe

Jeder Prompt ist komplett (gemeinsamer Anfang schon drin). Speichern im Länder-Ordner unter `Game Assets\<Land>\` mit genau dem angegebenen Namen – dann findet `tools/make_bg.py` das Bild automatisch.
Unterwasser-Bilder: das Spiel zeichnet Kai, Muscheln, Quallen und (in der Cenote) die Tropfsteine selbst – darum im Bild keine Tiere bzw. Tropfsteine nur weit hinten.

### China

**`Game Assets\China\Background - Chinesische Mauer.png`** (`cn_wall`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Chinesische Mauer schlängelt sich über grüne Berge, mit Wachtürmen aus Stein und Nebel in den Tälern, blauer Himmel mit Wolken. Vorne verläuft der breite, flache Weg oben auf der Mauer quer durch das ganze Bild, mit Zinnen am hinteren Rand. Auf diesem Weg läuft die Spielfigur.
```

**`Game Assets\China\Background - Bambuswald.png`** (`cn_bamboo`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein ruhiger Bambuswald in China mit hohen grünen Bambusstangen, weichem Sonnenlicht und Nebel. In der Mitte, etwas weiter hinten, sitzt eine Panda-Mama mit ihrem Baby und frisst Bambus. Unten ein flacher Waldboden mit Moos.
```

**`Game Assets\China\Background - Markt in Peking.png`** (`cn_beijing`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein bunter Markt in Peking mit roten Laternen, Ständen voller Nudeln, Teigtaschen und Reis, alte chinesische Häuser mit geschwungenen Dächern. Das Bild darf ruhig voll sein.
```

**`Game Assets\China\Background - Neujahrsfest.png`** (`cn_newyear`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Abend beim Chinesischen Neujahrsfest: eine Strasse mit Ketten aus roten Laternen, buntes Feuerwerk am violetten Himmel, chinesische Häuser mit geschwungenen Dächern, weiter hinten ein roter Löwentanz-Drache. Unten ein heller, freier Steinboden.
```

**`Game Assets\China\Background - Halleluja-Berge.png`** (`cn_mountains`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Halleluja-Berge in Zhangjiajie: hohe, schmale Felssäulen mit grünen Bäumen oben drauf, dazwischen Nebel und Wolken, blauer Himmel. Unten eine flache Aussichtsplattform aus hellem Stein.
```

### Indonesien

**`Game Assets\Indonesien\Background - Affenwald Ubud.png`** (`id_monkeys`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Affenwald in Ubud auf Bali: dichter grüner Dschungel, alte moosbewachsene Steinfiguren und Treppen eines Tempels, Lianen, Sonnenstrahlen. Keine Affen. Unten ein flacher Weg aus Steinplatten.
```

**`Game Assets\Indonesien\Background - Bakso-Imbiss.png`** (`id_bakso`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein kleiner, bunter Strassen-Imbiss (Warung) in Indonesien mit Holztheke, grossen dampfenden Suppentöpfen, Schüsseln und Gewürzen, draussen Palmen. Unten ein flacher Holzboden.
```

**`Game Assets\Indonesien\Background - Tempel Uluwatu.png`** (`id_uluwatu`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Weg zum Tempel Uluwatu auf Bali: hohe Klippen über dem tiefblauen Meer, balinesische Tempeltore aus grauem Stein, blühende Frangipani-Bäume. Unten ein heller, flacher Steinweg.
```

**`Game Assets\Indonesien\Background - Raja Ampat unter Wasser.png`** (`id_reef`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser in Raja Ampat: bunte Korallenriffe, klares türkisblaues Wasser, Sonnenstrahlen fallen von der Wasseroberfläche schräg herein. Ganz oben ein schmaler Streifen Wasseroberfläche, ganz unten heller Sandboden mit Korallen. Höchstens ein paar winzige Fischschwärme weit hinten.
```

**`Game Assets\Indonesien\Background - Insel Komodo.png`** (`id_komodo`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Insel Komodo: trockene grüne Hügel, ein Strand mit rosafarbenem Sand, türkises Meer, ein paar Palmen. Keine Tiere. Unten ein flacher Sandweg.
```

### Australien

**`Game Assets\Australien\Background - Outback.png`** (`au_outback`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das rote australische Outback: roter Sand, trockene Büsche, ein paar Eukalyptusbäume, weit hinten der grosse rote Felsen Uluru, blauer Himmel. Unten ein flacher roter Sandweg.
```

**`Game Assets\Australien\Background - Australischer Busch.png`** (`au_animals`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein sonniger australischer Busch mit Eukalyptusbäumen, Felsen und einem kleinen Wasserloch. Das Bild darf ruhig voll sein.
```

**`Game Assets\Australien\Background - Opernhaus Sydney.png`** (`au_opera`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Abend am Hafen von Sydney: das Opernhaus mit seinen weissen Segeldächern leuchtet, dahinter die Harbour Bridge, die Lichter spiegeln sich im Wasser, dunkelblauer Himmel. Unten eine flache Promenade.
```

**`Game Assets\Australien\Background - Grasland.png`** (`au_bush`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Weites australisches Grasland mit Eukalyptusbäumen, roten Felsen und blauem Himmel. Keine Tiere. Unten eine flache Wiese.
```

**`Game Assets\Australien\Background - Great Barrier Reef.png`** (`au_reef`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser am Great Barrier Reef: grosse, bunte Korallen in vielen Farben, klares blaues Wasser, Sonnenstrahlen von oben. Ganz oben ein schmaler Streifen Wasseroberfläche, unten heller Sandboden. Keine Fische.
```

### Hawaii

**`Game Assets\Hawaii\Background - Surfwellen.png`** (`hi_surf`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das Meer vor Hawaii mit grossen türkisen Wellen, weit hinten grüne Berge, ein Strand mit Palmen. Unten ein flacher Streifen Wasser, auf dem die Spielfigur surft.
```

**`Game Assets\Hawaii\Background - Strand Hawaii.png`** (`hi_beach`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein Traumstrand auf Hawaii mit Palmen, Hibiskusblüten, Surfbrettern im Sand und türkisem Meer. Das Bild darf ruhig voll sein.
```

**`Game Assets\Hawaii\Background - Schnorcheln Hawaii.png`** (`hi_snorkel`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Unter Wasser vor Hawaii: schwarze Lavafelsen mit Korallen und Seegras, klares blaues Wasser, Sonnenstrahlen von oben. Ganz oben ein schmaler Streifen Wasseroberfläche, unten heller Sandboden. Keine Tiere.
```

**`Game Assets\Hawaii\Background - Obststand am Strand.png`** (`hi_market`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Ein kleiner Obststand am Strand von Hawaii mit Ananas, Kokosnüssen, Bananen und Mangos, Palmen, Meer im Hintergrund. Unten flacher Sand.
```

**`Game Assets\Hawaii\Background - Vulkan Kilauea.png`** (`hi_volcano`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Die Küste vor dem Vulkan Kilauea: glühende Lava fliesst ins Meer, Dampfwolken steigen auf, Abendhimmel in Orange und Violett. Unten ein flacher Strand aus schwarzem Lavasand.
```

### Mexiko

**`Game Assets\Mexiko\Background - Strand von Tulum.png`** (`mx_tulum`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Der Strand von Tulum in Mexiko: weisser Sand, türkises Meer, Palmen, oben auf der Klippe die alte Maya-Ruine. Unten flacher weisser Sand.
```

**`Game Assets\Mexiko\Background - Mexikanische Küche.png`** (`mx_kitchen`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine bunte mexikanische Küche mit Talavera-Fliesen, auf dem Tisch ein Molcajete aus dunklem Vulkanstein, Tontöpfe, Avocados und Chilis, bunte Papierfähnchen (Papel picado) an der Decke. Unten ein flacher Fliesenboden.
```

**`Game Assets\Mexiko\Background - Cenote unter Wasser.png`** (`mx_cenote`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine Unterwasser-Höhle in einer Cenote: dunkles türkises Wasser, helle Lichtstrahlen fallen durch ein Loch in der Decke, Tropfsteine nur weit hinten. Oben eine felsige Höhlendecke, unten ein flacher, felsiger Boden.
```

**`Game Assets\Mexiko\Background - Día de Muertos.png`** (`mx_muertos`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Eine Strasse am Abend des Día de Muertos: bunte Papierfähnchen (Papel picado), orange Cempasúchil-Blumen, Kerzen, ein Altar mit Pan de muerto, fröhliche Farben. Das Bild darf ruhig voll sein.
```

**`Game Assets\Mexiko\Background - Wale beobachten.png`** (`mx_whales`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein, damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Das Meer vor der Küste von Mexiko an einem sonnigen Tag: tiefblaues Wasser, ein kleines Boot mit Menschen weiter hinten, Berge an der Küste in der Ferne. Keine Wale. Unten ruhiges, flaches Meer.
```

---

## F – Neue Figuren (optional, bis dahin zeichnet das Spiel Platzhalter)

Für Kai immer `Game Assets\Kai\KAI Charactersheet 01.png` mit hochladen. Nach dem Speichern Claude Bescheid geben – Claude schneidet aus und trägt die Sprites ein.

**F1 `Game Assets\Hawaii\Kai taucht.png`** – Kai schwimmt/taucht (Raja Ampat, Mantas, Cenote)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche Haare, gleiche Kleidung, gleiche Grösse und gleicher Stil, aber ohne Rucksack und mit einer Taucherbrille und einem Schnorchel. Er schwimmt waagrecht unter Wasser nach rechts, Kopf rechts, Beine links. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Schwimmzyklus: die Beine strampeln und die Arme machen Schwimmbewegungen in 4 Phasen. Keine Schrift, keine Blasen, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

**F2 `Game Assets\Hawaii\Kai surft.png`** – Kai auf dem Surfbrett (Hawaii, Abschnitt 1)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche Haare, gleiche Kleidung, gleiche Grösse und gleicher Stil, aber ohne Rucksack und barfuss. Er steht auf einem gelben Surfbrett und surft nach rechts, Knie leicht gebeugt, Arme zur Seite für das Gleichgewicht, fröhliches Gesicht. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: leicht unterschiedliche Körperhaltungen beim Balancieren (wie eine kleine Wackel-Animation). Das Brett ist in allen 4 Bildern auf derselben Höhe. Kein Wasser, keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur und im Brett darf kein Grün vorkommen.
```

**F3 `Game Assets\Hawaii\Manta.png`** – Mantarochen (gleitet im Hintergrund vorbei)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Ein grosser, freundlicher Mantarochen mit dunkelblauem Rücken, weissem Bauch, breiten Flügeln und langem dünnem Schwanz, sanftes Lächeln. Ansicht von schräg oben, schwimmt nach rechts. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Flügelschlag: Flügel oben, Mitte, unten, Mitte. Keine Schrift, keine Blasen, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Im Tier darf kein Grün vorkommen.
```

**F4 `Game Assets\Mexiko\Krebs.png`** – Krebs am Strand von Tulum (statt Fahrrad)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Ein lustiger roter Strandkrebs mit grossen Scheren und Stielaugen, frecher Blick. Seitenansicht, er krabbelt schnell nach rechts. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Krabbelzyklus mit 4 verschiedenen Beinstellungen, die Scheren schnappen. Alle 4 Bilder stehen auf derselben Höhe. Keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Im Tier darf kein Grün vorkommen.
```

Später möglich (jetzt Emojis): Glücksdrachen (China), Affen (Indonesien), Kängurus (Australien) – je stehen/hüpfen/weglaufen wie die Tauben.

---

## G – Frankreich: Souvenirladen (02.12.)

Speichern in `Game Assets\Frankreich\`. 8 Souvenirs (Preis): Baguette-Schlüsselanhänger 5, Postkarte Eiffelturm 6, Lavendelsäckchen 8, Baskenmütze 10, Croissant-Plüschtier 12, Ringel-Shirt 15, Schneekugel Eiffelturm 18, Eiffelturm-Modell 25.

**G1 `Game Assets\Frankreich\Background - Souvenirladen Paris.png`** (`fr_shop`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Holzboden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben, keine Preisschilder.

Motiv: Ein gemütlicher, heller Souvenirladen in Paris. In der Mitte eine hölzerne Verkaufstheke, dahinter ist niemand – hinter der Theke ist eine ruhige, leere Wand, weil dort später eine Verkäuferin hinkommt. Links und rechts von der Theke Holzregale und Tischchen. Darauf stehen gut sichtbar, gross genug und mit Abstand zueinander genau diese 8 Souvenirs, jedes nur einmal: 1. ein kleiner Schlüsselanhänger in Form eines Baguettes, 2. ein Ständer mit Postkarten vom Eiffelturm, 3. ein Korb mit lila Lavendelsäckchen, 4. eine schwarze Baskenmütze auf einem Hutständer, 5. ein Croissant als Plüschtier mit lachendem Gesicht, 6. ein blau-weiss gestreiftes Ringel-Shirt auf einem Kleiderbügel, 7. eine Schneekugel mit dem Eiffelturm darin, 8. ein grosses Modell vom Eiffelturm aus braunem Metall. Im Fenster sieht man in der Ferne den Eiffelturm. Warmes, freundliches Licht.
```

**G2 `Game Assets\Frankreich\Verkäuferin Paris.png`** (Sprite-Sheet, `seller_fr`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine hübsche, freundliche junge Französin, Verkäuferin in einem Souvenirladen in Paris: schwarze Baskenmütze, dunkle Haare, rot-weiss gestreiftes Oberteil, dunkelblaue Schürze, fröhliches Lächeln. Immer ganz von Kopf bis Fuss zu sehen, von vorne, in allen Bildern gleich gross und auf derselben Höhe. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand dazwischen: 1. steht und lächelt, 2. winkt zur Begrüssung, 3. zeigt mit der Hand nach links, 4. zeigt mit der Hand nach rechts, 5. klatscht fröhlich in die Hände, 6. Daumen hoch, 7. reicht mit beiden Händen eine kleine Papiertüte nach vorne, 8. überlegt mit der Hand am Kinn. Keine Theke, keine Möbel, keine Schrift, keine Schatten. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. In der Figur darf kein Grün vorkommen.
```

---

## H – Schweiz (02.12.) – alles in `Game Assets\Schweiz\`

Neue Reihenfolge: 1 Uetliberg (Laufen) · 2 Bernhardiner · 3 Käsefondue (NEU: Brot tunken) · 4 Klettern am Eiger (NEU) · 5 Matterhorn (Foto) · dazu Souvenirladen (Verkäufer = Matts Vater in Tracht, Fotos bei ChatGPT mit hochladen).
Souvenirs: Schokolade 5, Postkarte Matterhorn 6, Kuhglocke 8, Käselaib 10, Kuh-Plüschtier 12, Taschenmesser 15, Mini-Alphorn 18, Schweizer Uhr 25.

**H1 `Background - Uetliberg.png`** (`ch_hike`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben. Der linke und der rechte Rand sollen ruhig sein (Wiese, Himmel), damit man das Bild nahtlos aneinanderreihen kann.

Motiv: Wanderweg auf dem Uetliberg bei Zürich. Grüne Wiesen mit Blumen, ein paar Tannen, unten in der Ferne die Stadt Zürich und der blaue Zürichsee, ganz hinten schneebedeckte Alpen. Blauer Himmel. Unten verläuft quer durch das ganze Bild ein flacher Wanderweg aus Erde.
```

**H2 `Background - Grosser St. Bernhard.png`** (`ch_snow`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Verschneiter Bergpass in den Schweizer Alpen (Grosser St. Bernhard). In der Mitte, etwas weiter hinten, ein altes Steinhaus (Hospiz) mit einer Schweizer Fahne, daneben ein kleiner zugefrorener Bergsee, hohe Schneeberge, blauer Himmel. Unten flacher, glatter Schnee.
```

**H3 `Background - Käsefondue Stube.png`** (`ch_fondue`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Gemütliche Schweizer Holzstube in einem Chalet, warmes Licht. Genau in der Mitte steht auf einem Holztisch mit rot-weiss karierter Tischdecke ein grosser Fonduetopf (Caquelon) voll mit geschmolzenem gelbem Käse über einer kleinen Flamme. Der Tisch geht über die ganze Bildbreite, die Tischkante ist im unteren Drittel. Über dem Topf ist viel freier Platz (dort hängt später die Fonduegabel). Hinten ein Fenster mit Blick auf Schneeberge, Kuhglocken und ein Holzschrank an der Wand. Keine Gabeln, kein Brot auf dem Tisch.
```

**H4 `Background - Kletterwand Eiger.png`** (`ch_climb`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Querformat 16:9. Keine Personen, keine Tiere, keine Schrift, keine Seile, keine Kletterhaken.

Motiv: Man schaut gerade auf eine steile, graue Felswand am Eiger in den Schweizer Alpen, die Wand füllt das ganze Bild. Ganz links und ganz rechts sieht man an den Rändern ein Stück blauen Himmel und weit unten grüne Täler. Die Felswand hat nur kleine Risse und Kanten, keine grossen Vorsprünge. WICHTIG: Der obere und der untere Bildrand müssen genau zusammenpassen, damit man das Bild nahtlos übereinander stapeln kann.
```

**H5 `Background - Matterhorn.png`** (`ch_matterhorn`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Das Matterhorn mit Schnee vor blauem Himmel, gross in der Mitte. Davor eine grüne Blumenwiese und ein kleiner, ruhiger Bergsee, in dem sich der Berg spiegelt. Unten flache Wiese.
```

**H6 `Souvenirladen Schweiz.png`** (`ch_shop`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Im untersten Achtel ein flacher, freier Holzboden. Keine Personen, keine Schrift, keine Buchstaben, keine Preisschilder.

Motiv: Ein gemütlicher Schweizer Souvenirladen in einem Holzchalet. In der Mitte eine hölzerne Verkaufstheke, dahinter ist niemand – hinter der Theke ist eine ruhige, leere Holzwand, weil dort später ein Verkäufer hinkommt. Links und rechts von der Theke Holzregale und Tischchen. Darauf stehen gut sichtbar, gross genug und mit Abstand zueinander genau diese 8 Souvenirs, jedes nur einmal: 1. eine Tafel Schweizer Schokolade in rotem Papier, 2. ein Ständer mit Postkarten vom Matterhorn, 3. eine kleine Kuhglocke an einem bunten Lederband, 4. ein runder Käselaib mit Löchern, 5. eine schwarz-weisse Kuh als Plüschtier, 6. ein rotes Schweizer Taschenmesser, aufgeklappt, 7. ein kleines Alphorn aus Holz, 8. eine elegante Armbanduhr auf einem kleinen Kissen. Im Fenster sieht man Schneeberge. Warmes, freundliches Licht.
```

**H7 `Verkäufer Schweiz.png`** (Sprite-Sheet, `seller_ch`) – **die Fotos von Matts Vater mit hochladen**
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Mann wie auf den hochgeladenen Fotos: gleiches Gesicht, gleiche weisse Haare, gleicher Schnurrbart, gleiche Brille, freundliches Lachen. Er ist Verkäufer in einem Schweizer Souvenirladen und trägt eine Schweizer Sennen-Tracht: kurze dunkelblaue Jacke (Edelweiss-Hemd darunter, weiss mit kleinen Edelweiss-Blumen), rotes Halstuch, dunkle Hose. Immer ganz von Kopf bis Fuss zu sehen, von vorne, in allen Bildern gleich gross und auf derselben Höhe. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand dazwischen: 1. steht und lächelt, 2. winkt zur Begrüssung, 3. zeigt mit der Hand nach links, 4. zeigt mit der Hand nach rechts, 5. klatscht fröhlich in die Hände, 6. Daumen hoch, 7. reicht mit beiden Händen eine kleine Papiertüte nach vorne, 8. überlegt mit der Hand am Kinn. Keine Theke, keine Möbel. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In der Figur darf kein Grün vorkommen.
```

**H8 `Kai klettert.png`** (Sprite-Sheet, `kai_climb`) – **`Kai\KAI Charactersheet 01.png` mit hochladen**
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiche Haare, gleiche Kleidung, gleicher Rucksack, gleicher Stil. Er klettert eine Felswand hoch, man sieht ihn von hinten. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand – ein Kletterzyklus: 1. rechte Hand oben, linkes Bein oben, 2. beide Hände auf gleicher Höhe, 3. linke Hand oben, rechtes Bein oben, 4. beide Hände auf gleicher Höhe. Keine Felswand, keine Seile. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In der Figur darf kein Grün vorkommen.
```

**H9 `Fallende Steine.png`** (Sprite-Sheet, `rock_fall`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 4 verschiedene graue Felsbrocken (Steinschlag in den Bergen), etwa gleich gross, rundlich-kantig, nebeneinander in einer Reihe mit viel Abstand. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Stein darf kein Grün vorkommen.
```

**H10 `Fonduegabel.png`** (Sprite-Sheet, `fondue_fork`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine lange Fonduegabel mit rotem Holzgriff, senkrecht, Spitze nach unten. 3 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand, die Gabel ist in allen Bildern genau gleich: 1. ein Brotwürfel steckt auf der Gabel, 2. derselbe Brotwürfel, jetzt mit gelbem, geschmolzenem Käse überzogen, lange Käsefäden hängen herunter, 3. die Gabel ohne Brot. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In der Gabel und im Brot darf kein Grün vorkommen.
```

### Schweiz – Nachbesserungen (02.12. abends)

**H11 `Eiger Gipfel.png`** (Sprite, `eiger_summit`)
```
Erstelle ein Bild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Sehr breites Querformat (etwa 3:1). Die oberste Spitze eines grauen Felsbergs (Eiger in den Schweizer Alpen) mit Schnee auf den Kanten, die Felsen gehen unten über die ganze Bildbreite (dort schliesst später die Kletterwand an). Ganz oben in der Mitte steht ein echtes hölzernes Gipfelkreuz aus dunklem, verwittertem Holz, fest im Fels verankert, daneben ein paar flache Steine, auf denen man stehen kann. Keine Personen, keine Schrift. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Bild darf kein Grün vorkommen.
```

**H12 `Tiere Matterhorn.png`** (Sprite-Sheet, `alp_animals`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 6 echte Tiere aus den Schweizer Alpen, jedes einzeln, ganz zu sehen, von der Seite, schaut nach rechts, freundlich, natürlich gezeichnet (keine Fantasietiere). 6 Bilder in 2 Reihen zu je 3, gleich gross, mit viel Abstand dazwischen: 1. ein Murmeltier, das aufrecht auf den Hinterbeinen steht, 2. ein Steinbock mit grossen, gebogenen Hörnern, 3. eine Gämse mit kleinen, hakenförmigen Hörnern, 4. ein Walliser Schwarznasenschaf (weisse Wolle, schwarzes Gesicht und schwarze Ohren), 5. eine braune Kuh mit einer grossen Kuhglocke am Lederband, 6. ein Bartgeier mit ausgebreiteten Flügeln im Flug. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Tieren darf kein Grün vorkommen.
```

**H13 `Bruno Bernhardiner.png`** (Sprite-Sheet, `bruno`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Bruno, ein grosser, freundlicher Bernhardiner-Hund (braun-weisses Fell, rotes Halsband mit einem kleinen Holzfass am Hals). Immer von der Seite, schaut nach rechts, in allen Bildern gleich gross und auf derselben Höhe. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand: 1.–4. ein Laufzyklus (4 Phasen, die Beine bewegen sich wie beim echten Laufen), 5. steht ruhig, 6. schnüffelt mit der Nase am Boden, 7. bellt mit offenem Maul, 8. sitzt und hechelt fröhlich. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Hund darf kein Grün vorkommen.
```

**H14 `Frierende Wanderer.png`** (Sprite-Sheet, `hikers`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 4 verschiedene Wanderer (2 Männer, 2 Frauen, verschiedene Haarfarben) in Winterkleidung mit Mütze, Schal und Rucksack. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand. Obere Reihe: jeder der 4 Wanderer sitzt im Schnee, hat die Arme um sich geschlungen und zittert vor Kälte (blaue Nase, Gänsehaut, aber nicht traurig, kindgerecht). Untere Reihe: dieselben 4 Wanderer in derselben Reihenfolge, jetzt stehend, eine warme rote Decke um die Schultern, lachend und winkend. Kein Schnee im Bild. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Figuren darf kein Grün vorkommen.
```

**H15 `Kai Mountainbike.png`** (Sprite-Sheet, `kai_bike`) – **`Kai\KAI Charactersheet 01.png` mit hochladen**
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Junge wie auf dem hochgeladenen Bild: gleiches Gesicht, gleiche Haare, gleiche Kleidung, gleicher Stil, dazu ein blauer Velohelm. Er fährt auf einem roten Mountainbike nach rechts, von der Seite gesehen. Junge und Velo sind in allen Bildern gleich gross. 6 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: 1.–4. Tretzyklus (die Pedale und Beine in 4 verschiedenen Stellungen, Räder auf derselben Höhe), 5. Sprung: das Velo ist in der Luft, Vorderrad etwas höher, der Junge steht auf den Pedalen und lacht, 6. Bremsen: der Junge lehnt sich weit nach hinten, Hinterrad blockiert. Kein Boden, keine Staubwolken. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In Junge und Velo darf kein Grün vorkommen.
```

**H16 `Velo Hindernisse.png`** (Sprite-Sheet, `bike_obst`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 5 Dinge auf einem Waldweg in den Schweizer Bergen, jedes von der Seite gesehen, alle stehen auf derselben Bodenhöhe, nebeneinander in einer Reihe mit viel Abstand: 1. ein dicker, umgefallener Baumstamm, quer liegend, mit echter Rinde und hellen Jahresringen an der Schnittfläche, 2. eine knorrige, dicke Baumwurzel, die als Bogen aus dem Boden ragt, 3. ein grosser grauer Stein, 4. eine Holzrampe (Schanze) für Mountainbikes, die nach rechts schräg ansteigt, 5. eine flache braune Wasserpfütze. Kein Gras, keine Pflanzen. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Dingen darf kein Grün vorkommen.
```

**H17 `Kuh läuft.png`** (Sprite-Sheet, `cow_walk`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Eine freundliche braun-weisse Schweizer Kuh mit einer grossen Kuhglocke am Lederband, ganz zu sehen, von der Seite, schaut nach rechts, in allen Bildern gleich gross und auf derselben Höhe. 5 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: 1. steht ruhig und kaut, 2.–5. ein Laufzyklus nach rechts (4 Phasen, die Beine bewegen sich wie beim echten Gehen). Kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In der Kuh darf kein Grün vorkommen.
```

---

## I – Italien – speichern in `Game Assets\Italien\`

**I1 `Kanal Venedig von oben.png`** (`it_canal`, Gondel-Spiel)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Hochformat 9:16. Blick genau von oben auf einen Kanal in Venedig: in der Mitte breites, türkisgrünes Wasser von unten nach oben durch das ganze Bild, links und rechts die Dächer und Ränder von bunten venezianischen Häusern (rote Ziegeldächer, Blumenkästen), am Wasserrand schmale Steinwege. Keine Boote, keine Brücken, keine Personen, keine Schrift. WICHTIG: Der obere und der untere Bildrand müssen genau zusammenpassen, damit man das Bild nahtlos übereinander stapeln kann.
```

**I2 `Gondel von oben.png`** (`gondola_top`) – **`Kai\KAI Charactersheet 01.png` mit hochladen**
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Blick genau von oben: eine schwarze venezianische Gondel, die nach oben fährt (Spitze oben). Hinten steht der Junge vom hochgeladenen Bild (von oben gesehen: Haare, Schultern, Rucksack) mit einem langen Ruder. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand: das Ruder in 4 Stellungen (Ruderbewegung). Kein Wasser. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In Gondel und Junge darf kein Grün vorkommen.
```

**I3 `Kanal Hindernisse von oben.png`** (`canal_obst`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Blick genau von oben, 5 Dinge nebeneinander in einer Reihe mit viel Abstand: 1. drei hölzerne Pfähle mit blau-weissen Streifen, zusammengebunden, 2. ein braunes Wassertaxi aus Holz, Spitze nach unten, 3. eine schwarze Gondel mit einem Gondoliere im gestreiften Hemd und Strohhut, Spitze nach unten, 4. eine schwimmende goldene Karnevalsmaske, 5. eine steinerne Brücke quer über das ganze Bild (breit, von oben). Kein Wasser. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Dingen darf kein Grün vorkommen.
```

**I4 `Karnevalsmasken.png`** (`masks`, Masken-Musik)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 4 verschiedene venezianische Karnevalsmasken mit fröhlichem Gesicht, jede in einer anderen Hauptfarbe: 1. rot mit Gold, 2. blau mit Silber, 3. gelb mit Gold, 4. lila mit Federn. Darunter dieselben 4 Masken noch einmal, jetzt mit offenem Mund (singend) und leuchtend. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Masken darf kein Grün vorkommen.
```

**I5 `Souvenirladen Venedig.png`** (`it_shop`)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Im untersten Achtel ein flacher, freier Boden aus hellen Steinplatten. Keine Personen, keine Schrift, keine Buchstaben, keine Preisschilder.

Motiv: Ein gemütlicher kleiner Souvenirladen in Venedig mit alten Backsteinwänden und Holzregalen, warmes Licht. In der Mitte eine hölzerne Verkaufstheke, dahinter ist niemand – hinter der Theke ist eine ruhige, leere Wand, weil dort später ein Verkäufer hinkommt. Links und rechts von der Theke Regale und Tischchen. Darauf stehen gut sichtbar, gross genug und mit Abstand zueinander genau diese 8 Souvenirs, jedes nur einmal: 1. ein Kühlschrankmagnet in Form einer Pizza, 2. ein Ständer mit Postkarten von Venedig, 3. ein Gondoliere-Strohhut mit rotem Band, 4. eine Packung Spaghetti, 5. eine bunte venezianische Karnevalsmaske, 6. eine kleine schwarze Gondel als Modell, 7. eine bunte Vase aus Murano-Glas, 8. ein Modell vom Kolosseum. Durch ein Fenster sieht man einen Kanal mit einer Gondel. Warmes, freundliches Licht.
```

**I6 `Gino Gondoliere.png`** (Sprite-Sheet, `seller_it`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Gino, ein fröhlicher italienischer Gondoliere: blau-weiss gestreiftes Hemd, Strohhut mit rotem Band, rotes Halstuch, dunkle Hose, Schnurrbart, freundliches Lachen. Immer ganz von Kopf bis Fuss zu sehen, von vorne, in allen Bildern gleich gross und auf derselben Höhe. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand dazwischen: 1. steht und lächelt, 2. winkt zur Begrüssung, 3. zeigt mit der Hand nach links, 4. zeigt mit der Hand nach rechts, 5. klatscht fröhlich in die Hände, 6. Daumen hoch, 7. reicht mit beiden Händen eine kleine Papiertüte nach vorne, 8. überlegt mit der Hand am Kinn. Keine Theke, keine Möbel, kein Ruder. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In der Figur darf kein Grün vorkommen.
```

**I7 `Pizzeria Rom.png`** (`it_pizza`, Auffangspiel Pizza)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden aus Terrakotta-Fliesen, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Schrift, keine Buchstaben.

Motiv: Eine gemütliche italienische Pizzeria in Rom. Hinten ein grosser gemauerter Holzofen mit Feuer, Regale mit Tomatendosen, Olivenöl-Flaschen und Mehlsäcken, Knoblauchzöpfe an der Wand, ein Fenster mit Blick auf das Kolosseum. Warmes Licht. Die obere Bildhälfte ist eher ruhig (dort fallen später Sachen herunter).
```

**I8 `Pizza Zutaten fallend.png`** (Sprite-Sheet, `pizza_fall`, **MAGENTA**, damit grünes Gemüse möglich ist)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 9 Dinge, jedes einzeln, ganz zu sehen, etwa gleich gross, nebeneinander in einer Reihe mit viel Abstand: 1. eine reife rote Tomate mit kleinem grünem Stiel, 2. eine weisse Mozzarella-Kugel, 3. ein brauner Champignon, 4. eine glänzende schwarze Olive, 5. ein Stück Salami (Wurstende mit Anschnitt), 6. ein Zweig frisches grünes Basilikum mit 3–4 Blättern, 7. eine glänzende grüne Paprika, 8. ein alter, schmutziger Wanderschuh, 9. eine bunt geringelte Socke mit Loch. Hintergrund: einfarbig knallpink / Magenta (#FF00FF), ganz flach. Keine Schrift, keine Schatten. In den Dingen darf kein Pink und kein Lila vorkommen.
```

**I9 `Rialto Pizzastand.png`** (`it_rialto`, Bonus Pizzastand)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Querformat 2:1. Keine Personen, keine Schrift, keine Buchstaben.

Motiv: Hinten die berühmte weisse Rialtobrücke aus Stein über den Canal Grande in Venedig, mit Gondeln auf dem Wasser und bunten Häusern, blauer Himmel. Ganz vorne ein kleiner Pizzastand aus Holz mit rot-weiss gestreiftem Sonnendach: eine hölzerne Theke geht über das untere Viertel des Bildes. Rechts auf der Theke steht ein runder gemauerter Steinofen mit offener Öffnung und leuchtendem Feuer darin. Die Mitte der Theke ist frei (dort liegt später die Pizza), links vor dem Stand ist Platz für einen Gast. Oben links ist der Himmel ruhig (dort kommt später eine Sprechblase hin).
```

**I10 `Pizza Zutaten von oben.png`** (Sprite-Sheet, `pizza_items`) – erledigt (auf Magenta gemacht, mit Basilikum: 1 Teig, 2 Tomatensauce, 3 Mozzarella, 4 Salami, 5 Pilze, 6 Oliven, 7 Basilikum, 8 Mais)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Alles genau von oben gesehen, jedes Ding einzeln, nebeneinander in einer Reihe mit viel Abstand: 1. ein runder, roher Pizzateig (gross), 2. ein kleines Schälchen mit Tomatensauce, 3. eine Scheibe Mozzarella, 4. eine Scheibe Salami, 5. eine Scheibe Champignon, 6. eine Scheibe schwarze Olive (Ring), 7. ein kleines Häufchen gelbe Maiskörner. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Dingen darf kein Grün vorkommen.
```

**I11 `Pizza Gäste.png`** (Sprite-Sheet, `customers`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 4 verschiedene freundliche Gäste in Venedig: 1. ein Mann mit Bart und Mütze, 2. eine Frau mit Sonnenhut, 3. ein Opa mit Gehstock, 4. ein Mädchen mit Zöpfen. Alle immer ganz von Kopf bis Fuss zu sehen, von vorne, gleich gross. 8 Bilder in 2 Reihen zu je 4, gleich gross, mit viel Abstand. Obere Reihe: die 4 Gäste warten gespannt und zeigen auf etwas. Untere Reihe: dieselben 4 Gäste in derselben Reihenfolge, jetzt glücklich mit einer Pizza in der Hand. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Figuren darf kein Grün vorkommen.
```

**NEU 03.12. (ersetzt I9 und I10, dazu I12):**
- I9 `Rialto Pizzastand.png`: wie oben, zusätzlich: „In der Mitte hinter der Theke ist freier Platz (dort steht später der Pizzabäcker) … oben in der Mitte ist Platz für eine Speisekarten-Tafel.“
- I10 `Pizza Zutaten von oben.png`: jetzt auf MAGENTA (#FF00FF), 8 Dinge: Teig, Tomatensauce, Mozzarella, Salami (kräftig rot), Champignon, schwarze Olive, Basilikumblatt (grün!), Mais. sprites.json: "magenta": true.
- I12 `Kai Pizzabäcker.png` (`kai_pizza`, Charactersheet mit hochladen): Kochmütze + Schürze, von der Hüfte aufwärts, 6 Bilder: steht/lächelt, belegt, schiebt mit Pizzaschaufel in den Ofen, holt Pizza heraus, gibt Pizza nach vorne, jubelt. Giftgrün.
- Speisekarte im Spiel: Marinara, Margherita, Salami, Funghi, Salami-Funghi, Pizza Venezia, Pizza Kai.

**I12 `Kolosseum.png`** (`it_rome`, Memory Rom – Bild steht still)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Das Kolosseum in Rom an einem sonnigen Tag, gross in der Mitte, mit seinen vielen Bögen in warmem, goldbraunem Stein. Links und rechts hohe, schlanke Zypressen und Pinien, ein paar alte Säulen und Steinreste vom Forum Romanum, blauer Himmel mit kleinen weissen Wolken. Unten ein heller, flacher Platz aus alten Pflastersteinen. Freundliche, warme Farben.
```

**I13 `Ätna.png`** (`it_etna`, Foto-Spiel – Bild steht still)
```
Erstelle ein Hintergrundbild im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar), passend zu einem Weltraum- und Reise-Abenteuer für Kinder. Sehr breites Querformat (etwa 3:1). Es ist der Hintergrund für ein seitliches Kinderspiel: Im untersten Achtel des Bildes ist ein flacher, freier Boden, auf dem die Spielfigur läuft – dort steht nichts im Weg. Keine Personen, keine Tiere, keine Schrift, keine Buchstaben.

Motiv: Der Vulkan Ätna auf Sizilien, gross im Hintergrund, mit Schnee auf der Spitze und einer kleinen, friedlichen weissen Rauchwolke (kein Feuer, keine Lava). Davor grüne Hügel mit Zitronen- und Orangenbäumen, Weinreben und ein kleines Dorf mit hellen Häusern und roten Dächern. Blauer Himmel. Unten eine flache Wiese mit ein paar gelben Blumen.
```

**I14 `Tiere Ätna.png`** (Sprite-Sheet, freiwillig – Tiere nicht online geprüft)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). 6 echte Tiere aus Sizilien, jedes einzeln, ganz zu sehen, von der Seite, schaut nach rechts, freundlich, natürlich gezeichnet (keine Fantasietiere). 6 Bilder in 2 Reihen zu je 3, gleich gross, mit viel Abstand dazwischen: 1. ein Rotfuchs, 2. eine Girgentana-Ziege (weisses Fell, lange, korkenzieherartig gedrehte Hörner), 3. ein grauer sizilianischer Esel, 4. ein Wildkaninchen, 5. ein Stachelschwein mit aufgestellten schwarz-weissen Stacheln, 6. ein Mäusebussard mit ausgebreiteten Flügeln im Flug. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. In den Tieren darf kein Grün vorkommen.
```

**I15–I20: Ätna-Tiere mit Laufbildern / Flügelschlag** – für jedes Tier ein eigenes Sprite-Sheet. **`Italien\Tiere Ätna.png` jedes Mal mit hochladen**, damit die Tiere gleich aussehen. Das Spiel nimmt die Laufbilder automatisch, sobald sie eingebaut sind (countries.js starAnim).

**I15 `Fuchs läuft.png`** (Sprite-Sheet, `etna_fox`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 1, der Rotfuchs), gleiche Farben, gleiches Fell, gleiche Grösse. Der Rotfuchs läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**I16 `Ziege läuft.png`** (Sprite-Sheet, `etna_goat`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 2, die weisse Ziege mit den gedrehten Hörnern), gleiche Farben, gleiches Fell, gleiche Grösse. Die Ziege läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**I17 `Esel läuft.png`** (Sprite-Sheet, `etna_donkey`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 3, der graue Esel), gleiche Farben, gleiches Fell, gleiche Grösse. Der Esel läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**I18 `Kaninchen hüpft.png`** (Sprite-Sheet, `etna_rabbit`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 4, das Wildkaninchen), gleiche Farben, gleiches Fell, gleiche Grösse. Das Kaninchen hüpft nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine und der Körper bewegen sich: 1. sitzt geduckt, bereit zum Absprung, 2. stösst sich mit den Hinterbeinen ab, Körper gestreckt, 3. in der Luft, ganz lang gestreckt, Vorderpfoten nach vorne, 4. landet auf den Vorderpfoten, Hinterbeine kommen nach. Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**I19 `Stachelschwein läuft.png`** (Sprite-Sheet, `etna_porcupine`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 5, das Stachelschwein), gleiche Farben, gleiches Fell, gleiche Grösse. Das Stachelschwein trippelt nach rechts, von der Seite gesehen, ganz zu sehen, die Stacheln bleiben gleich. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die kurzen Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**I20 `Bussard fliegt.png`** (Sprite-Sheet, `etna_buzzard`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 6, der Mäusebussard), gleiche Farben, gleiches Fell, gleiche Grösse. Der Mäusebussard fliegt nach rechts, von der Seite gesehen, ganz zu sehen. Der Körper bleibt in allen Bildern an derselben Stelle. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und ist auf derselben Höhe, nur die Flügel bewegen sich: 1. Flügel ganz oben, 2. Flügel waagrecht ausgebreitet, 3. Flügel ganz unten, 4. Flügel wieder waagrecht. Kein Boden, kein Gras. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H18–H23: Matterhorn-Tiere mit Laufbildern / Flügelschlag** – für jedes Tier ein eigenes Sprite-Sheet, in `Game Assets\Schweiz\` speichern. **`Schweiz\Tiere Matterhorn.png` jedes Mal mit hochladen**, damit die Tiere gleich aussehen. Das Spiel nimmt die Laufbilder automatisch (countries.js starAnim).

**H18 `Murmeltier läuft.png`** (Sprite-Sheet, `alp_marmot`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 1, das Murmeltier), gleiche Farben, gleiches Fell, gleiche Grösse. Das Murmeltier watschelt gemütlich auf allen vier Pfoten nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die kurzen Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H19 `Steinbock läuft.png`** (Sprite-Sheet, `alp_ibex`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 2, der Steinbock mit den grossen gebogenen Hörnern), gleiche Farben, gleiches Fell, gleiche Grösse. Der Steinbock läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H20 `Gämse läuft.png`** (Sprite-Sheet, `alp_chamois`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 3, die Gämse), gleiche Farben, gleiches Fell, gleiche Grösse. Die Gämse läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H21 `Schaf läuft.png`** (Sprite-Sheet, `alp_sheep`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 4, das Schwarznasenschaf), gleiche Farben, gleiches Fell, gleiche Grösse. Das Schaf läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H22 `Kuh läuft.png`** (Sprite-Sheet, `alp_cow`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau dasselbe Tier wie auf dem hochgeladenen Bild (Bild 5, die Kuh), gleiche Farben, gleiches Fell, gleiche Glocke, gleiche Grösse. Die Kuh läuft gemütlich nach rechts, von der Seite gesehen, ganz zu sehen, die Glocke am Hals bleibt dran. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Das Tier ist in allen 4 Bildern gleich gross und steht auf derselben Höhe (die Füsse auf derselben Linie), nur die Beine bewegen sich: 1. linkes Vorderbein und rechtes Hinterbein vorne, 2. alle Beine unter dem Körper (Mitte), 3. rechtes Vorderbein und linkes Hinterbein vorne, 4. alle Beine unter dem Körper (Mitte). Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Tier darf kein Grün vorkommen.
```

**H23 `Bartgeier fliegt.png`** (Sprite-Sheet, `alp_vulture`)
```
Erstelle ein Sprite-Sheet im Stil eines farbenfrohen 3D-Kinderbuchs (wie Pixar). Es ist genau derselbe Vogel wie auf dem hochgeladenen Bild (Bild 6, der Bartgeier), gleiche Farben, gleiches Gefieder, gleiche Grösse. Der Bartgeier fliegt nach rechts, von der Seite gesehen, ganz zu sehen. Der Körper bleibt in allen Bildern an derselben Stelle. 4 Bilder nebeneinander in einer Reihe, gleich gross, mit viel Abstand. Der Vogel ist in allen 4 Bildern gleich gross und auf derselben Höhe, nur die Flügel bewegen sich: 1. Flügel ganz oben, 2. Flügel waagrecht ausgebreitet, 3. Flügel ganz unten, 4. Flügel wieder waagrecht. Kein Boden, kein Gras, kein Schnee. Hintergrund: einfarbig giftgrün (#00FF00), ganz flach. Keine Schrift, keine Schatten. Im Vogel darf kein Grün vorkommen.
```
