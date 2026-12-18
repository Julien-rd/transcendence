import { Server } from "socket.io";
import { EVENTS } from "@bomberman/shared";

const server = new Server(4000);

console.log("Server Port 4000");

server.on("connection", (client) => {

	console.log("New Client arrived ...");

	client.on(EVENTS.PING, () => {

		client.emit(EVENTS.PONG);
	});

});