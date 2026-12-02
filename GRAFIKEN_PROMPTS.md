# Grafiken für ChatGPT – Bali's Space Adventures

So geht's:
1. Prompt in ChatGPT einfügen, Bild erzeugen.
2. Bild unter dem angegebenen **Dateinamen** speichern:
   - Hintergründe → `Game Assets\backgrounds\`
   - Figuren und Bilderbögen → `Game Assets\`
3. Claude Bescheid geben → Claude stellt frei, baut ein und zeigt eine Vorschau.

Solange ein Bild fehlt, zeigt das Spiel einen gezeichneten Platzhalter (unten links steht „Platzhalter: …“).
Reihenfolge: zuerst **Frankreich** (A + B), dann die Vorgeschichte (C), dann die anderen Länder (D).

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
