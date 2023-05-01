# Meilenstein 2: Schachbrett

## Dokumentation
Aufbau des Systems:
- Schachfeld visuell dargestellt über ein 2D-Array von 8x8 Feldern
- Jedes Feld hat eine Farbe (schwarz oder weiß) und eine Position (z.B. A1) --> nur visuell relevant
- Darstellung der Felder über HTML und CSS
- Figuren liegen absolut positioniert über den Feldern
- jedes Feld hat einen Zustand --> leer, besetzt
  - leer: kein Stein auf dem Feld
  - besetzt: ein Stein auf dem Feld --> Farbe des Steins (schwarz oder weiß) und Typ des Steins (Bauer, Turm, Springer, Läufer, Dame, König) mit angegeben
- Logik der Bewegungen und des Spiels grundsätzlich an einer Stelle "ChessLogic" zentralisiert
- Für die Bewegungen werden pro Figur eigene Methoden implementiert
- Für die Bewegungen werden die Felder in einem 2D-Array von 8x8 Feldern durchgegangen und die möglichen Züge in einer Liste gespeichert --> dann visuell dargestellt
- GUI nimmt die Eingaben entgegen und zeigt mögliche Züge an
- Berechnung der möglichen Züge aktuell nach jedem Klick auf eine Figur
- in jedem Zug wird überprüft, ob das Spiel zu Ende ist (Schachmatt, Patt, Remis, ...)
- GUI wird informiert, wenn das Spiel zu Ende ist und zeigt dies an
- GUI wird informiert, wenn ein Zug ausgeführt wurde und zeigt dies an
- Wenn Figur bewegt wird visuell, wird die Logik aktualisiert
- wenn Zug valide ist, wird die GUI von der Logik informiert und die Logik führt den Zug aus
- Zustand des Spiels gehalten über ein globales GameState Objekt

- Überprüfung der Implementierung auf Fehlerfreiheit:
@Glenn 

# Aus welchen Komponenten besteht die Softwarearchitektur?

Ist die Frage allgemein auf Schachbrett + Rust engine bezogen, oder geht es nur um die Komponenten des Schachbretts die wir bis jetzt gemacht haben?

# Wie interagieren die Komponenten miteinander?

Leitet sich dann aus der vorherigen Frage ab.

# Wie werden die Schachregeln implementiert?

Die Schachregeln werden in der Klasse 'chessLogics' implementiert. Dort werden für die jeweiligen Regeln einzelne Funktionen definiert, welche sich des gamestates und seiner Typen bedienen. So werden die möglichen Züge einzelner Figuren z.B. in der Funktion 'possibleTargetSquares' mittles einer switch-case-Methode berechnet. Für jede weitere Schachregel wird ebenso eine Funktion angelegt, welche mittels Errechnung der möglichen Spielzüge und der Überprüfung der Spielzüge auf Gültigkeit die Regeln implementiert.

# Wie werden die Bewegungsmöglichkeiten berechnet?

 Da die Schachregeln und Bewegungsmöglichkeiten zusammenspielen, ist die Logik der Bewegungen und des Spiels ebenfalls an der Stelle 'chessLogics' zentralisiert. Für die Bewegungen werden pro Figur eigene Methoden implementiert. Für die Bewegungen werden die Felder in einem 2D-Array von 8x8 Feldern durchgegangen und die möglichen Züge in einer Liste gespeichert. Die GUI nimmt die Eingaben entgegen und zeigt mögliche Züge an. Die Berechnung der möglichen Züge erfolgt aktuell nach jedem Klick auf eine Figur. In jedem Zug wird überprüft, ob das Spiel zu Ende ist (Schachmatt, Patt, Remis, ...). 

# Wie wird ihr Boardview gezeichnet?

Das Board wird über ein 2D-Array von 8x8 Feldern dargestellt. Jedes Feld hat eine Farbe (schwarz oder weiß) und eine Position (z.B. A1). Die Felder werden über HTML und CSS dargestellt und die Figuren liegen absolut positioniert über den Feldern. Jedes Feld hat einen Zustand, dieser kann leer oder besetzt sein. Ein Feld ist leer, wenn keine Figur auf dem Feld steht und besetzt, wenn eine Figur darauf steht. Diese Figuren können vom Typ pawn, king, queen, rook, bishop oder knight sein. In einem Anfangszustand 'initialGameState' werden die Figuren auf dem Board platziert.


# Wie wurde die Implementierung auf Fehlerfreiheit überprüft?

Die Implementierung der Schachregeln wurde während der Entwicklung so gut wie möglich durch das Benutzen der Software getestet. 

Zusätzlich wurden Unit-Tests implementiert, die auf den Perft-Results von der [Chessprogramming Wiki](https://www.chessprogramming.org/Perft_Results) basieren. Da die Implementierung der Schachregeln in TypeScript sehr langsam ist, können die Perft-Ergebnisse bei langer Testlaufzeit jedoch nur bis zu einer geringen Tiefe von 3-4 überprüft werden.

Die Ergebnisse der Unittests zeigen, dass unsere Implementierung noch nicht Fehlerfrei ist, aber bis auf wenige Spezialfälle sehr gut funktioniert. Wir wollen die letzten verbleibenden Ungenauigkeiten in der Implementierung daher während dem nächsten Meilenstein korrigieren.
