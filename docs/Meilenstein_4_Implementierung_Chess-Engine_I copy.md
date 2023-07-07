# Meilenstein 4: Implementierung Chess-Engine I

## Wie wird ein Zug in ihrer Enginge ausgerechnet?

Zum jetzigen Zeitpunkt werden alle möglichen Züge bis einer gegebenen Tiefe generiert und bewertet. Die Bewertung erfolgt anhand der Differenz der Materialstärke. 
Die Bewertungsfunktion ist derzeit noch sehr einfach gehalten und kombiniert später die Werte der einzelnen Figuren eines Spielers mit der dazugehörigen Piece-Tabelle.
Nachdem die berechneten Werte der Figuren eines Spielers berechnet wurde,
wird die Differenz der beiden Spieler berechnet und zurückgegeben.
In Zukunft wird die Bewertungsfunktion aber noch erweitert durch z.B.: early/late-game, Piece-Tables.

Der beste Zug wird beim Durchgehen der möglichen Züge mit dem `alpha`-Wert verglichen. Ist der Wert des Zuges größer als der `alpha`-Wert, wird `alpha` durch den Wert des Zuges ersetzt.
Dieser Vorgang wird für jeden Zug wiederholt. Am Ende wird der Zug mit dem höchsten Wert zurückgegeben.
Auch dieser Vorgang wird in Zukunft noch verbessert durch vorsortierte Listen von möglichen Zügen und Alpha-Beta-Suche.

## Wie wurde das Zeitmanagement umgesetzt?
Die iterativ vertiefende Tiefensuche zur Ermittlung des besten Zuges wird in einem eigenen Thread parallel zur Ein- und Ausgabe durchgeführt. Nach jeder Iteration wird der beste Zug in einer zwischen den Threads geteilten Datenstruktur abgespeichert. Wenn die maximale Suchtiefe erreicht wurde, wird das Ergebnis ausgegeben und der Thread terminiert. 

Die Suche kann außerdem jederzeit von außen durch ein Stop-Signal abgebrochen werden, wobei der aktuell beste Zug ausgegeben wird und der Such-Thread nach Beendigung der aktuellen Iteration terminiert. Dieses Signal wird genutzt, wenn der Stop-Befehl eingegeben wird oder die Bedenkzeit abgelaufen ist. Für letzteres wird ein zusätzlicher Thread gestartet, welcher für eine Dauer von 90% der Bedenkzeit pausiert wird und dann das Stop-Signal auslöst.

## Wie wurden die einzelnen Komponenten ihrer Chess Engine impelementiert?

### Suche
Der GameTree wird durch die iterative Tiefensuche bis zu einer gegebenen Tiefe aus dem aktuellen Boardstate generiert und durchsucht. 
Dabei werden alle möglichen Züge jeder generierten Ebene mit einem `alpha`-Wert verglichen, welcher mit "negativ unendlich" initialisiert wird.
Bewertet werden die Züge dabei durch die Differenz der Materialstärke der beiden Spieler.

### Bewertung
Die Evaluierungs-Funktion besteht derzeit nur aus der Berechnung der Materialstärke der beiden Spieler.
Dabei setzt sich die Materialstärke eines Spielers aus der Summe der Werte aller Figuren des Spielers zusammen. Erste Piece-Tables für die einzelnen Figuren sind bereits implementiert, fließen aber noch nicht in die Evaluation ein.



## Auf Grundlage welcher Methoden arbeitet ihre Engine?

Der Board Zustand wird durch ein BitBoard repräsentiert, für welches wir eine Library verwenden. Suche und Evaluation sind bisher sehr einfach gehalten, werden in Zukunft aber noch erweitert. Als Suche dient daher eine iterative Tiefensuche, welche durch Alpha-Beta-Pruning beschleunigt werden soll. Die Evaluation besteht derzeit nur aus der Berechnung der Materialstärke der beiden Spieler, die zu den Figuren gehörigen Piece-Tables sind vorhanden, werden aber noch nicht verwendet.

