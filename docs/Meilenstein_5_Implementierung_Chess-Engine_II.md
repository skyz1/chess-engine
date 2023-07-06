# Meilenstein 5: Implementierung Chess-Engine II

## Wie wird ein Zug in ihrer Enginge ausgerechnet?

genutzte Algorithmen und Datenstrukturen:

- Bitboards
- quiessence search
- iterative deepening
- alpha-beta pruning
- null move pruning
- negamax algorithm
- move ordering
- transposition tables
- piece tables
- material difference
- passed pawns
- pawn shield + king safety
- opening database
- caching zorbrist hashes
- parallel search with multiple threads
- principal variation search
- zero window search

## Auf Grundlage welcher Methoden arbeitet ihre Engine?

### Suche

- Bitboards
- quiessence search
- iterative deepening
- alpha-beta pruning
- null move pruning
- negamax algorithm
- move ordering
- transposition tables
- opening database
- caching zorbrist hashes
- parallel search with multiple threads
- principal variation search
- zero window search

### Bewertung

- piece tables
- material difference
- passed pawns
- pawn shield + king safety

Interessante Feststellungen:

- weitere Bewertungsheuristiken sind nicht implementiert, da durch die längere Evaluationszeit die Suchtiefe verringert wird. Getestet wurde z.B. mit Mobility scores, die aber nicht zu einer Verbesserung geführt haben, sondern nur die Suchtiefe verringert haben.

## Wie wurde das Experiment umgesetzt?

- gegebenes python benchmarking script wurde genutzt
- anpassung mit hilfe einer Iteration über movetimes von 1s bis 5s in 1s schritten
- ergebnisse gesammelt
- graphische Darstellung relevanter Faktoren dann über matplotlib

## Wie verschieben sich die Ergebnisse des Experimentes in Abhängigkeit von der Bedenkzeit?

- keine großen Unterschiede zwischen einzelnen Schritten
- leichter Anstieg erkennbar
- Unterschied zwischen 1s und 5s Bedenkzeit am größten erkennbar
- auch bei 1s Bedenkzeit schon sehr gute Ergebnisse (ca. 85% ???????) (auf 300 Puzzles)
- bei 5s Bedenkzeit ca. 95% ???????? (auf 300 Puzzles)

## Verändern sich die gemachten Fehler bei größerer Bedenkzeit?

- ja, weniger Fehler bei größerer Bedenkzeit
- es werden weniger Fehler gemacht, da die Engine mehr Zeit hat, um die beste Lösung zu finden
- einzelne Fehler-Kategorien werden weniger
- in Einzelfällen werden auch mehr Fehler gemacht, da die Engine mehr Zeit hat, um sich zu "verzählen"
