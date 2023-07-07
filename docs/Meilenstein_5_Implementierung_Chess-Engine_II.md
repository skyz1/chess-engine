# Meilenstein 5: Implementierung Chess-Engine II

## Wie wird ein Zug in ihrer Enginge ausgerechnet?

Die Engine verwendet eine Kombination aus verschiedenen Algorithmen und Datenstrukturen, um einen Zug zu berechnen. Dazu gehören Bitboards, quiessence search, iterative deepening, alpha-beta pruning, null move pruning, der Negamax-Algorithmus, Move Ordering, Transpositionstabellen, Piece Tables, Bewertungsfaktoren wie die Materialdifferenz, Passed Pawns und Pawn Shield + King Safety. Zudem werden eine Opening Database, das Caching von Zobrist-Hashes, die parallele Suche mit mehreren Threads, Principal Variation Search und Zero Window Search eingesetzt.

## Auf Grundlage welcher Methoden arbeitet ihre Engine?

Die Engine basiert auf ähnlichen Methoden wie bei der Zugberechnung, darunter Bitboards, quiessence search, iterative deepening, alpha-beta pruning, null move pruning, der Negamax-Algorithmus, Move Ordering, Transpositionstabellen, die Opening Database, das Caching von Zobrist-Hashes, die parallele Suche mit mehreren Threads, Principal Variation Search und Zero Window Search. Bei der Bewertung der Stellungen werden Piece Tables, die Materialdifferenz, Passed Pawns und Pawn Shield und King Safety verwendet.

Interessante Feststellung:
Weitere Bewertungsheuristiken sind nicht implementiert, da durch die längere Evaluationszeit die Suchtiefe verringert wird. Getestet wurde z.B. mit Mobility scores, die aber nicht zu einer Verbesserung geführt haben, sondern nur die Suchtiefe verringert haben.

## Wie wurde das Experiment umgesetzt?

Für das Experiment wurde ein vorhandenes Python-Benchmarking-Skript genutzt. Es wurde eine Anpassung vorgenommen, indem verschiedene Bedenkzeiten von 1s bis 5s in Schritten von 1s durchlaufen wurden. Die Ergebnisse wurden gesammelt und relevante Faktoren wurden graphisch mithilfe von Matplotlib dargestellt.

## Wie verschieben sich die Ergebnisse des Experimentes in Abhängigkeit von der Bedenkzeit?

Die Ergebnisse des Experiments zeigen, dass es keine großen Unterschiede zwischen den einzelnen Zeitschritten gibt. Es ist jedoch ein leichter Anstieg der Ergebnisse erkennbar. Der größte Unterschied in den Ergebnissen zeigt sich zwischen einer Bedenkzeit von 1s und 5s. Bereits bei einer Bedenkzeit von 1s wurden gute Ergebnisse erzielt (ca. 83,33% auf 300 Puzzles). Bei einer Bedenkzeit von 5s stieg die Trefferquote auf etwa 87% an (auf 300 Puzzles).

## Verändern sich die gemachten Fehler bei größerer Bedenkzeit?

Ja, bei größerer Bedenkzeit werden weniger Fehler gemacht. Die Engine hat mehr Zeit, um die beste Lösung zu finden, was zu einer Verringerung der Fehler führt. Einzelne Fehler-Kategorien nehmen ab, allerdings können in Einzelfällen auch mehr Fehler gemacht werden, da die Engine mehr Zeit hat, um sich zu "verrechnen".

## Ergebnisse des Experimentes

![Korrekt erkannte Puzzles](/score_result_100.png)

![Fehler je Kategorie](/failures_result_100.png)
