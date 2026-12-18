/*
 * Test-Client: verbindet sich mit dem Game-Server, schickt PING und wartet auf PONG.
 *
 * Alle Befehle im Hauptordner des Projekts ausführen.
 *
 * Einmalig auf einem neuen PC (installiert auch socket.io-client):
 *   npm install
 *
 * Terminal 1, Server starten:
 *   npm run dev -w apps/server
 *
 * Terminal 2, Test starten:
 *   npx tsx apps/server/tests/ping.ts
 *
 * Erwartet: "PONG empfangen" hier, "New Client arrived ..." beim Server.
 */


import { io } from "socket.io-client";
import { EVENTS } from "@bomberman/shared";

const socket = io("http://localhost:4000");

socket.on("connect", () => {


	socket.emit(EVENTS.PING);

	socket.on(EVENTS.PONG, () => {

		console.log("PONG empfangen");
		socket.disconnect();
	})

})