# Meilenstein 2: Schachbrett



# Aus welchen Komponenten besteht die Softwarearchitektur?

Die Softwarearchitektur besteht aus den Komponenten GUI, Logik und GameState. Die GUI ist für die Darstellung des Spiels zuständig. Die Logik ist für die Berechnung der möglichen Züge und die Überprüfung der Schachregeln zuständig. Das GameState-Objekt hält den aktuellen Zustand des Spiels. Konkret besteht das Schachbrett aus einer Kombination von folgenden React-Komponenten: Board, Square, Piece, PieceImage, Home, App.

# Wie interagieren die Komponenten miteinander?

Die Komponenten interagieren über ein globales GameState-Objekt miteinander. Die GUI wird über den GameState informiert, wenn ein Zug ausgeführt wurde oder das Spiel zu Ende ist. Die GUI informiert die Logik über die Eingaben des Spielers, die Logik wiederum informiert die GUI über die möglichen Züge, die der Spieler ausführen kann. Nach jedem Zug wird der das GameState-Objekt aktualisiert und die GUI wird über die Änderungen informiert.


# Wie werden die Schachregeln implementiert?

Die Schachregeln werden in den Dateien des Ordners 'ChessLogic' implementiert. Dort werden für die jeweiligen Regeln einzelne Funktionen definiert, welche sich des gamestates und seiner Typen bedienen. So werden die möglichen Züge einzelner Figuren z.B. in der Funktion 'possibleTargetSquares' mittles einer switch-case-Methode berechnet. Für jede weitere Schachregel wird ebenso eine Funktion angelegt, welche mittels Errechnung der möglichen Spielzüge und der Überprüfung der Spielzüge auf Gültigkeit die Regeln implementiert.

# Wie werden die Bewegungsmöglichkeiten berechnet?

 Da die Schachregeln und Bewegungsmöglichkeiten zusammenspielen, ist die Logik der Bewegungen und des Spiels ebenfalls an der Stelle 'chessLogics' zentralisiert. Für die Bewegungen werden pro Figur eigene Methoden implementiert. Für die Bewegungen werden die Felder in einem 2D-Array von 8x8 Feldern durchgegangen und die möglichen Züge in einer Liste gespeichert. Die GUI nimmt die Eingaben entgegen und zeigt mögliche Züge an. Die Berechnung der möglichen Züge erfolgt aktuell nach jedem Klick auf eine Figur. In jedem Zug wird überprüft, ob das Spiel zu Ende ist (Schachmatt, Patt, Remis, ...). 

# Wie wird ihr Boardview gezeichnet?

Das Board wird über ein 2D-Array von 8x8 Feldern dargestellt. Jedes Feld hat eine Farbe (schwarz oder weiß) und eine Position (z.B. A1). Die Felder werden über HTML und CSS dargestellt und die Figuren liegen absolut positioniert über den Feldern. Jedes Feld hat einen Zustand, dieser kann leer oder besetzt sein. Ein Feld ist leer, wenn keine Figur auf dem Feld steht und besetzt, wenn eine Figur darauf steht. Diese Figuren können vom Typ pawn, king, queen, rook, bishop oder knight sein. In einem Anfangszustand 'initialGameState' werden die Figuren auf dem Board platziert.


# Wie wurde die Implementierung auf Fehlerfreiheit überprüft?

Die Implementierung der Schachregeln wurde während der Entwicklung so gut wie möglich durch das Benutzen der Software getestet. 

Zusätzlich wurden Unit-Tests implementiert, die auf den Perft-Results von der [Chessprogramming Wiki](https://www.chessprogramming.org/Perft_Results) basieren. Da die Implementierung der Schachregeln in TypeScript sehr langsam ist, können die Perft-Ergebnisse bei langer Testlaufzeit jedoch nur bis zu einer geringen Tiefe von 3-4 überprüft werden.

Die Ergebnisse der Unittests zeigen, dass unsere Implementierung noch nicht Fehlerfrei ist, aber bis auf wenige Spezialfälle sehr gut funktioniert. Wir wollen die letzten verbleibenden Ungenauigkeiten in der Implementierung daher während dem nächsten Meilenstein korrigieren.
