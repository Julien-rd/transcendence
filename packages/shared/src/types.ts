
export type Tile = "floor" | "wall" | "crate";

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

export type ItemType = "bombUp" | "fireUp" | "speedUp" | "bombKick" | "powerGlove";

export interface Item {

	type:		ItemType;
	pos:		Position;	// Position in FELDNUMMERN (wie Fire.pos)

}

export type Direction = "left" | "right" | "down" | "up" ;

export interface Position {

	x: number;	//Spalte
	y: number;	//Zeile

	// 0, 0 ist links oben
}


export interface Player {

	slot: 		number;		// zb Player 1, fuer startpos im Match
	userId: 	number;		// User ID in der Datenbank (unique)
	name: 		string;		// Anzeigename

	bombCapacity: 	number;	// Startwert und Maximum aus rules.json, +1 durch Bomb Up
	blastRange: 	number; // Startwert und Maximum aus rules.json, +1 durch Fire Up
	movementSpeed: 	number;	// Einheiten pro Tick, Kommazahl. Erhöht durch Rollschuhe (Speed Up).

	bombsPlaced:	number;	// Wie viele Bomben gerade auf dem Feld liegen.
							// +1 beim Legen, -1 beim Explodieren (auch bei Kettenreaktion!)
							// Legen nur erlaubt, wenn bombsPlaced < bombCapacity

	bombKick: 	boolean;
	powerGlove: boolean;

	alive: 		boolean;// false, sobald der Spieler im Feuer stand. Am Ende jedes Ticks wird gezählt: genau 1 lebt → Sieg, Runde sofort vorbei. 0 leben → Unentschieden.
						// game logik stoppt wenn siegesnaimation, dh bomben am feld spielen noch animation ab, explosieren aber nicht mehr,  spiel stopp!


	kills:		number;	// (optional)  kills pro match // selbstmord als sonderfall!

	pos:		Position;	 // Player Position auf der Map player.pos.x und player.pos.y
	moveIntent: Direction | null; // gedrückte Bewegungstaste = Animation; null = keine gedrückt (festes Bild)
	facing:		Direction;

}

export interface GameState {

	tick:		number;
	field:		Tile[][];	// Zugriff: field[y][x]
	players:	Player[];
	bombs:		Bomb[];
	fires:		Fire[];
	items:		Item[];		// nur sichtbare, noch nicht eingesammelte

	//mapSeed

	status:		"running" | "finished";	// bei "finished" ändert tick() nichts mehr
	winnerSlot:	number | null;			// null = noch kein Sieger oder Unentschieden

}
