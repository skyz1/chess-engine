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