# Länder – Übersicht (Stand 02.12.2026, abends)

Jedes Land hat 5 Abschnitte. Jeder Abschnitt: Begleiter-Einleitung → 3-2-1 → Spiel → Sterne → Quiz → „Schon gewusst?“.
Pro Abschnitt 5 Münzen (jede nur einmal) und Lys mit einer Frage (+1 Münze beim ersten Mal).
Der 5. Abschnitt ist immer ein Foto-Spiel – das beste Foto kommt ins Fotoalbum für Abu.

Spielarten (Baukasten `src/mini.js`, Einstellungen in `src/countries.js`):
- **Laufen** – Kai läuft von allein, springt über Hindernisse, sammelt Dinge.
- **Auffangen** – Dinge fallen herunter, gute auffangen, falsche nicht.
- **Hinlaufen** – Kai läuft hin und her zu Zielen (Tauben aufscheuchen usw.).
- **Memory** – 6 Paare finden.
- **Foto** – im richtigen Moment knipsen.
- **Tauchen** (neu) – Kai schwimmt von allein nach rechts, ⬆/⬇ hoch und runter, sammelt Dinge, weicht Quallen bzw. Tropfsteinen aus.

Alle Länder unten sind **spielbar mit Platzhaltern**. Bilder siehe `GRAFIKEN_PROMPTS.md`.

| Land | 1 | 2 | 3 | 4 | 5 (Foto) | Begleiter |
|---|---|---|---|---|---|---|
| Frankreich | Paris – Tauben am Eiffelturm (Hinlaufen) | Bäckerei – Brot fangen (Auffangen) | Lavendelfelder Valensole (Laufen, Bienen) | Côte d'Azur – Essen (Memory) | Filmfestival Cannes – Stars auf dem roten Teppich | Pierre, die Taube |
| Schweiz | Bern – Souvenirladen (Memory) | Uetliberg-Wanderung (Laufen) | Bernhardiner – frierende Wanderer wärmen (Hinlaufen) | Käsefondue (Auffangen) | Matterhorn | Bruno, der Bernhardiner |
| Italien | Venedig – Gelato über Brücken (Laufen) | Markusplatz – Tauben (Hinlaufen) | Pizza in Rom (Auffangen) | Kolosseum (Memory) | Ätna | Gino, der Gondoliere |
| Ägypten | Kamelritt nach Gizeh (Laufen) | In der Pyramide (Memory) | Sphinx – Käfer zählen (Hinlaufen) | Nil – Fische fangen (Auffangen) | Tal der Könige | Amira, die Katze |
| Indien | Holi-Fest – Farben fangen (Auffangen) | Chandni Chowk (Memory) | Schlangenbeschwörer (Hinlaufen) | Butter Chicken (Auffangen) | Taj Mahal | Raja, der Elefant |
| China | Chinesische Mauer – Fledermäuse sammeln (Laufen) | Bambuswald – Futter für Pandas (Auffangen) | Peking (Memory) | Neujahrsfest – Glücksdrachen, rote Umschläge (Hinlaufen) | Halleluja-Berge | Fu, die Glücksfledermaus |
| Indonesien | Affenwald Ubud – Bananen bringen (Hinlaufen) | Bakso-Suppe (Auffangen) | Tempel Uluwatu – Blüten (Laufen) | Raja Ampat – Muscheln (Tauchen) | Komodo | Kiki, der Affe |
| Australien | Outback – Bumerangs (Laufen) | Tiere Australiens (Memory) | Opernhaus Sydney – Instrumente (Auffangen) | Kängurus (Hinlaufen) | Great Barrier Reef (unter Wasser) | Joey, das Känguru |
| Hawaii | Surfen – Hibiskus (Laufen auf dem Surfbrett) | Aloha (Memory) | Mantas – Fische zählen (Tauchen) | Ananas & Kokos (Auffangen) | Vulkan Kilauea | Kura-Kura, die Schildkröte (aus dem Buch) |
| Mexiko | Strand von Tulum – Fussball mit Luna, Krebs = 2 Saltos (Hinlaufen) | Guacamole im Molcajete (Auffangen) | Cenote Chac Mool – Edelsteine, Tropfsteine, Schatz (Tauchen) | Día de Muertos (Memory) | Wale beobachten | Axo, der Axolotl |

Bei allen neuen „Hinlaufen“-Spielen gilt wie bei den Tauben: Ziele verschwinden nach 4–7 s (vorher schauen sie sich um), mehrere auf einmal = Bonus, Sterne ab 40/55 Punkten.

## Lys-Fragen
Aus dem Buch (Antwortseiten): Eiffelturm-Höhe, Baguette, 4 Landessprachen, Bernhardiner-Fass, Gondoliere, Mumie, Anch, Schlangenbeschwörer, Sari.
Aus dem Buchtext gemacht (Buch hat dort keine Lys-Frage): Lavendel, Côte d'Azur, Uetliberg, Fondue, Matterhorn-Höhe, Markusplatz-Glockenturm, Pizza, Kolosseum, Ätna-Höhe, Kairo, Sphinx, Nil, Holi, Butter Chicken, Taj Mahal.
Selbst ausgedacht (nicht aus dem Buch, bitte prüfen): **roter Teppich** (Cannes).
China–Mexiko aus dem Buch: Länge der Chinesischen Mauer, Komododrache, Didgeridoo („Welches Instrument spiele ich?“), Tiere Australiens, Lei, Manta, Molcajete, Stalaktiten/Stalagmiten.
China–Mexiko aus dem Buchtext gemacht: Panda-Futter, Peking 21 Mio., Halleluja-Berge/Avatar, Affenwald 700 Affen, 17.000 Inseln, Korallen, Schnabeltier legt Eier, 90 % an der Küste, Axolotl, Pan de muerto.
China–Mexiko selbst ausgedacht (Allgemeinwissen, nicht online geprüft): Neujahr/Ungeheuer Nian, Opfergaben-Körbchen auf Bali, Bumerang, Honolulu auf Oahu, Manta frisst Plankton, Ananas wächst ~2 Jahre, Lava, Blauwal bis 30 m.
Buchfrage **„Was bedeutet BALI?“** nicht übernommen – die Antwort ist mir nicht sicher bekannt. Wenn du sie weisst, baue ich sie ein.

## Bitte prüfen (nicht im Internet nachgeschaut)
- Einwohnerzahlen auf den Länderseiten (Frankreich ~68 Mio., Schweiz ~9 Mio., Italien ~59 Mio., Ägypten ~107 Mio., Indien über 1,4 Mrd., jeweils 2024).
- Begleiter-Namen und Tiere (Pierre, Bruno, Gino, Amira, Raja) – frei erfunden, gern ändern.
- Buch sagt „Nil = längster Fluss der Welt“ – im Spiel steht vorsichtiger „einer der längsten Flüsse der Welt“.
- Neue Länder: China ~1,4 Mrd., Indonesien ~280 Mio., Australien ~27 Mio., Hawaii ~1,4 Mio., Mexiko ~130 Mio. (2024).
- **Indonesien Hauptstadt:** im Spiel „Jakarta“. Indonesien baut eine neue Hauptstadt (Nusantara) – bitte prüfen, was aktuell gilt.
- Chinesische Mauer „über 21.000 km“, Komodowaran „bis 3 m“, Blauwal „bis 30 m“, Ananas „etwa 2 Jahre“.
- Begleiter China–Mexiko (Fu, Kiki, Joey, Axo) frei erfunden; Kura-Kura ist aus dem Buch.

## Noch offen
- Ende: Kai bringt Abu das volle Fotoalbum (Buchseite 16 „Welcome back“ passt dafür).
- Souvenirläden in den neuen Ländern (bisher nur Norwegen).
