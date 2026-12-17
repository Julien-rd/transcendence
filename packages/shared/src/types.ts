
export type Tile = "floor" | "wall" | "box";

export interface Bomb {

	ticksLeft:	number;
	pos:		Position;	//Position in EINHEITEN (wie Player.pos, 16 pro Feld).
	ownerSlot: 	number;
	blastRange: number;

}

export interface Fire {

	ticksLeft:	number;
	pos:		Position;	//Position in FeldNummern!
	ownerSlot: 	number;

}

export type Direction = "left" | "right" | "down" | "up" ;

export interface Position {

	x: number;	//Spalte
	y: number;	//Zeile

	// 0, 0 ist links oben
}


export interface Player {

	slot: 		number;	// zb Player 1, fuer startpos im Match
	userId: 	number;	// User ID in der Datenbank (unique)
	name: 		string;	// Anzeigename

	maxBombs: 	number;	// Startwert und Maximum aus rules.json, +1 durch Bomb Up
	blastRange: number; // Startwert und Maximum aus rules.json, +1 durch Fire Up
	speed: 		number;	// Startwert und Maximum aus rules.json, erhöht durch Rollschuhe (Speed Up).

	bombsPlaced:number;	// Wie viele Bomben gerade auf dem Feld liegen.
						// +1 beim Legen, -1 beim Explodieren (auch bei Kettenreaktion!)
						// Legen nur erlaubt, wenn bombsPlaced < maxBombs

	bombKick: 	boolean;
	powerGlove: boolean;

	alive: 		boolean;// false, sobald der Spieler im Feuer stand. Am Ende jedes Ticks wird gezählt: genau 1 lebt → Sieg, Runde sofort vorbei. 0 leben → Unentschieden.
						// game logik stoppt wenn siegesnaimation, dh bomben am feld spielen noch animation ab, explosieren aber nicht mehr,  spiel stopp!
	wins:		number;
	loses:		number;
	equal:		number;
	kills:		number;	// kills pro match // selbstmord als sonderfall! 

	pos:		Position;	 // Player Position auf der Map player.pos.x und player.pos.y
	moveIntent: Direction | null; // gedrückte Bewegungstaste = Animation; null = keine gedrückt (festes Bild)

}

export interface GameState {

	tick: 		number;
	players:	Player[];


}