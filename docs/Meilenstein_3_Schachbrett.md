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

## Wie kommuniziert eine Chess GUI über UCI mit einer Chess Engine?

### Funktionsweise von UCI [http://page.mi.fu-berlin.de/block/uci.htm]

UCI steht für "universal chess interface" und ist ein Protokoll zur Kommunikation von Chess-GUIs mit Chess-Engines. Dabei Erfolgt die Kommunikation über die Standardeingabe und -ausgabe des Engine-Programms. Die Befehle werden in Textformat übertragen und jeder Befehl befindet sich in einer eigenen Zeile, wobei das erste Wort der Zeile der Name des Befehls ist und dann die Befehlsparameter folgen.

Beim Start der Engine wird der `uci` Befehl gesendet um die Nutzung von UCI zur Kommunikation festzulegen. Anschließend wird der `isready` Befehl gesendet, um auf eine Antwort der Engine nach vollständiger Initialisierung zu warten.

Der `position` Befehl wird verwendet, um den internen Spielzustand der Engine festzulegen. Mögliche Parameter sind `startpos` für die Startposition oder `fen` gefolgt von dem Spielzustand in FEN-Notation. Die Berechnung des besten Zuges muss dann mit dem `go`-Befehl gestartet werden. Die Suche kann mit Parametern eingeschränkt werden. Beispielsweise kann die Zugzeit mit `movetime`, die Anzahl der durchsuchten Positionen mit `nodes` und die Suchtiefe mit `depth` beschränkt werden.

Abschließend kann die Engine mit dem `quit`-Befehl beendet werden. Es werden außerdem weitere Befehle zum Debugging, zur Konfiguration der Engine und zum Pondering unterstützt. Beim Pondering kann die Engine schon die nächsten Züge planen, während der Gegner am Zug ist.

### Kommunikation über UCI mittels Electron
Beim Start der Anwendung wird Javascript-Code zum Initialisieren der Anwendung in einer Node.js Umgebung im Main-Prozess ausgeführt. Das Electron-Framework nutzt dann Chromium, um die auf Webtechnologien basierende Nutzeroberfläche anzuzeigen. Die Chromium-Engine wird aus Sicherheitsgründen in einem separaten Renderer-Prozess mit eingeschränktem Zugriff auf das System startet. Der Javascript-Code zum Rendern der Nutzeroberfläche wird dann in einer Sandbox in ausgeführt und kann nicht direkt mit dem System interagieren, wodurch die Ausführung von unsicherem Code verhindert wird.

Die Chess-Engine kann daher nur aus dem Main-Prozess über die Native-APIs von Node.js gestartet und angesprochen werden. Die Nutzereingaben, welche zur Kommunikation mit der Engine führen, werden jedoch im Renderer-Prozess verarbeitet. Daher ist eine Interprozess-Kommunikation zwischen Main- und Renderer-Prozess nötig, um die über den Renderer-Prozess angezeigte Schachposition an den Main-Prozess und die Züge der Engine vom Main- an den Renderer-Prozess weiterzuleiten.

Electron bietet dazu eine bidirektionale Kommunikation zwischen beiden Prozessen an, die es dem Entwickler ermöglicht, sichere Funktionen im Main-Prozess zu deklarieren, die dann aus dem Renderer-Prozess aufgerufen werden können.

Zur Kommunikation mit der Engine wird eine Funktion zum Starten der Engine, eine zur Suche des besten Zuges und eine zum Beenden der Engine vom Main-Prozess zur Verfügung gestellt. Die Start-Funktion startet die Engine als Child-Prozess des Main-Prozesses, initialisieriert die Kommunikation über die Standardeingabe und -ausgabe und sendet folgende Befehle zur Initialisierung von UCI:
```
uci
isready
ucinewgame
position startpos
```
Die Funktion zur Suche des besten Zuges sendet zuerst die Position und dann den Befehl zur Suche des Besten Zuges in einer Sekunde zur Engine und wartet anschließend auf die Antwort der Engine:
```
position fen <fen>
go movetime 1000
```
Die Funktion zum Beenden der Engine sendet den `quit`-Befehl.