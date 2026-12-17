import type { Direction } from "./types.js";

export interface MoveCommand {

	seq: number;
	dir: Direction | null;

}

export interface BombCommand {

	seq: number;

}


export const EVENTS = {

  // Browser → Server
  MOVE: "move",
  BOMB: "bomb",
  CHAT_SEND: "chat:send",
  LOBBY_SEARCH: "lobby:search",
  PING: "ping",

  // Server → Browser
  STATE: "state",
  GAME_EVENT: "game:event",
  CHAT_MESSAGE: "chat:message",
  PONG: "pong",

} as const;


