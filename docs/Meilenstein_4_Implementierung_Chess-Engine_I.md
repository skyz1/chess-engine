# Meilenstein 4: Implementierung Chess-Engine I

## Wie wird ein Zug in ihrer Enginge ausgerechnet?

Zum jetzigen Zeitpunkt werden alle möglichen Züge bis zu der tiefe 4 generiert und bewertet. Die Bewertung erfolgt anhand der Differenz der Materialstärke. 
Die Bewertungsfunktion ist derzeit noch sehr einfach gehalten und kombiniert die Werte der einzelnen Figuren eines Spielers mit der dazugehörigen Piece Tabelle. Nachdem die berechneten Werte der Figuren eines Spielers berechnet wurde,
wird die Differenz der beiden Spieler berechnet und zurückgegeben.
In Zukunft wird die Bewertungsfunktion aber noch erweitert durch z.B.: early/late-game piece-tables.

Der beste Zug wird beim Durchgehen der möglichen Züge mit dem `alpha`-Wert verglichen. Ist der Wert des Zuges größer als der `alpha`-Wert, wird `alpha` durch den Wert des Zuges ersetzt.
Dieser Vorgang wird für jeden Zug wiederholt. Am Ende wird der Zug mit dem höchsten Wert zurückgegeben.
Auch dieser Vorgang wird in Zukunft noch verbessert durch vorsortierte Listen von möglichen zügen und Alpha-Beta-Suche.
## Wie wurde das Zeitmanagement umgesetzt?

## Wie wurden die einzelnen Komponenten ihrer Chess Engine impelementiert?

Der GameTree wird durch die iterative Tiefensuche bis zu einer gegebenen Tiefe (derzeit Tiefe 4) aus dem aktuellen Boardstate generiert und durchsucht. 
Dabei werden alle möglichen Züge jeder generierten Ebene mit einem `alpha`-Wert verglichen, welcher mit "negativ unendlich" initialisiert wird.
Bewertet werden die Züge dabei durch die Differenz der Materialstärke der beiden Spieler.

Die Evaluierungs-Funktion besteht derzeit nur aus der Berechnung der Materialstärke der beiden Spieler.
Die Materialstärke eines Spielers setzt sich aus der Summe der Werte aller Figuren des Spielers, multipliziert mit den jeweiligen Piecetables der Figuren, zusammen.



## Auf Grundlage welcher Methoden arbeitet ihre Engine?

Der Board Zustand wird durch ein BitBoard repräsentiert, für welches wir eine Library verwenden.

