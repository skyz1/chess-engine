# Meilenstein 4: Implementierung Chess-Engine I

## Wie wird ein Zug in ihrer Enginge ausgerechnet?

Zum jetzigen Zeitpunkt werden alle möglichen Züge bis einer gegebenen Tiefe generiert und bewertet. Die Bewertung erfolgt anhand der Differenz der Materialstärke sowie auf Grundlage von Piece-Tables.

Die Bewertungsfunktion ist derzeit noch sehr einfach gehalten und kombiniert später verschiedene Faktoren. Hierzu sollen unter anderem Rochaden als auch die Position der Figuren auf dem Brett berücksichtigt werden. Die Piece-Tables sind bereits implementiert, aber wurden noch nicht optimiert. Nachdem die berechneten Werte der Figuren eines Spielers berechnet wurde,
wird die Differenz der beiden Spieler berechnet und zurückgegeben.
In Zukunft wird die Bewertungsfunktion aber noch erweitert durch z.B.: early/late-game, Piece-Tables.

Der beste Zug wird dann beim Itererieren durch eine Variante des Alpha-Beta-Prunings ermittelt. Es handelt sich dabei um den Negamax-Algorithmus.
Auch dieser Vorgang wird in Zukunft noch verbessert durch vorsortierte Listen von möglichen Zügen und weitere Optimierungen (z.B. Lookup-Tables).

## Wie wurde das Zeitmanagement umgesetzt?

Die Suche zur Ermittlung des besten Zuges wird in einem eigenen Thread parallel zur Ein- und Ausgabe durchgeführt. Nach jeder Iteration wird der beste Zug in einer zwischen den Threads geteilten Datenstruktur abgespeichert. Wenn die maximale Suchtiefe erreicht wurde, wird das Ergebnis ausgegeben und der Thread terminiert.

Die Suche kann außerdem jederzeit von außen durch ein Stop-Signal abgebrochen werden, wobei der aktuell beste Zug ausgegeben wird und der Such-Thread nach Beendigung der aktuellen Iteration terminiert. Dieses Signal wird genutzt, wenn der Stop-Befehl eingegeben wird oder die Bedenkzeit abgelaufen ist. Für letzteres wird ein zusätzlicher Thread gestartet, welcher für eine Dauer von 90% der Bedenkzeit pausiert wird und dann das Stop-Signal auslöst.

## Wie wurden die einzelnen Komponenten ihrer Chess Engine impelementiert?

### Suche

Die Suche wird in einem eigenen Thread durchgeführt, welcher nach jeder Iteration den besten Zug in einer zwischen den Threads geteilten Datenstruktur abspeichert. Die Suche kann jederzeit von außen durch ein Stop-Signal abgebrochen werden, wobei der aktuell beste Zug ausgegeben wird und der Such-Thread nach Beendigung der aktuellen Iteration terminiert.
Zum Suchen wird der GameTree generiert und stückweise durchsucht. Für die Auswahl von zu verfolgenden Suchpfaden wird die Evaluierungs-Funktion sowie der Negamax-Algorithmus verwendet.

### Bewertung

Zum aktuellen Zeitpunkt werden in der Evaluierungsfunktion nur die Materialstärke der Spieler sowie einfache Piece-Tables verwendet. Für die Piece-Tables wurde folgende Quelle als Vorlage genutzt: Chess Programming Wiki: [Piece-Square Tables](https://www.chessprogramming.org/PeSTO%27s_Evaluation_Function).
Die Evaluierungs-Funktion besteht derzeit nur aus der Berechnung der Materialstärke der beiden Spieler.
Dabei setzt sich die Materialstärke eines Spielers aus der Summe der Werte aller Figuren des Spielers zusammen. Erste Piece-Tables für die einzelnen Figuren sind bereits implementiert, fließen aber noch nicht in die Evaluation ein.

## Auf Grundlage welcher Methoden arbeitet ihre Engine?

Der Board Zustand wird durch ein BitBoard repräsentiert, für welches wir eine Library verwenden. Suche und Evaluation sind bisher sehr einfach gehalten, werden in Zukunft aber noch erweitert. Als Suche dient daher eine iterative Tiefensuche, welche durch Alpha-Beta-Pruning beschleunigt werden soll. Die Evaluation besteht derzeit nur aus der Berechnung der Materialstärke der beiden Spieler, die zu den Figuren gehörigen Piece-Tables sind vorhanden, werden aber noch nicht verwendet.
