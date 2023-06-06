# Meilenstein 3: GUI

## Wie kann unsere Chess GUI durch weitere Views erweitert werden?

Um unsere Chess GUI um weitere Views zu erweitern, können wir neue Komponenten in das Layout der "Board"-Komponente einfügen. Es besteht auch die Möglichkeit, diese neuen Komponenten in Unterkomponenten zu integrieren, falls erforderlich. Bei der Integration neuer Komponenten ist es besonders wichtig, auf das Layout und die Verschiebung des Layouts zu achten. Wir müssen sicherstellen, dass die Größe, Position und das Layout der neuen Komponenten korrekt angepasst werden, um eine optimale Darstellung und Benutzererfahrung zu gewährleisten.

## Wofür werden PGN und FEN eingesetzt?

PGN (Portable Game Notation) und FEN (Forsyth-Edwards Notation) haben verschiedene Verwendungszwecke in unserer Chess GUI:

    PGN wird als Notation verwendet, um gemachte Züge anzuzeigen. Wir können eine separate Ansicht namens "Notation View" implementieren, die die PGN-Notation verwendet, um die bisherigen Züge anzuzeigen. Dadurch können Benutzer das Spielverlauf nachverfolgen.
    FEN wird für die Kommunikation mit der UCI Engine verwendet, um den besten Zug zu erhalten. Wir können den aktuellen Spielzustand in FEN-Format umwandeln und an die UCI Engine senden. Die Engine analysiert den Zustand und gibt den besten Zug zurück.
    FEN wird auch für die Berechnung der Perft-Zahl verwendet. Perft ist ein Algorithmus, der die Anzahl der möglichen legalen Züge in einer bestimmten Position zählt. Indem wir den Spielzustand in FEN-Format umwandeln, können wir die Perft-Berechnung durchführen.
    Darüber hinaus können wir auch die Möglichkeit bieten, Situationen zu importieren und zu exportieren. Wir können ein Popup-Fenster implementieren, das es Benutzern ermöglicht, einen String im jeweiligen Format (PGN oder FEN) einzugeben, um eine bestimmte Situation zu importieren. Ebenso können wir ein Popup-Fenster zum Exportieren implementieren, das sowohl den PGN- als auch den FEN-String der aktuellen Situation anzeigt.

## Wie funktioniert unser Parser für diese Formate?

Unser Parser ermöglicht die Konvertierung zwischen den String-Formaten (PGN und FEN) und dem internen Spielzustand (GameState). Hier ist eine kurze Beschreibung, wie der Parser für beide Formate funktioniert:

    FEN-Parser:
        Um einen FEN-String in einen GameState umzuwandeln, lesen wir den FEN-String ein und splitten ihn in seine einzelnen Teile auf. Diese Teile werden dann in die entsprechenden Elemente des GameState umgewandelt, z. B. die Position der Figuren auf dem Schachbrett, den Spieler am Zug, die Rochade-Möglichkeiten usw.
        Um einen GameState in einen FEN-String umzuwandeln, gehen wir alle Elemente des GameState in der richtigen Reihenfolge durch und konvertieren sie in ihre entsprechenden String-Versionen. Diese Strings werden dann zu einem vollständigen FEN-String zusammengesetzt.

    PGN-Parser:
        Um Inhalte aus der Notation View in das PGN-Format umzuwandeln, lesen wir die Inhalte der Notation View ein und wandeln sie in einen PGN-Format-String um. Die meisten Teile der Notation können dabei beibehalten werden. Zusätzlich fügen wir die erforderlichen Informationen für PGN hinzu, wie z. B. Event-Name, Spielort, Datum usw.
        Um einen PGN-String einzulesen, gehen wir langsam alle Züge im PGN-String durch. Nach jedem Zug passen wir den GameState entsprechend an. Dadurch können Benutzer die Züge schrittweise über Buttons ausführen. Wir starten mit der normalen Schach-Startposition und ermöglichen es Benutzern, bis zum letzten im PGN notierten Zug zu klicken und den Spielverlauf nachzuvollziehen.
