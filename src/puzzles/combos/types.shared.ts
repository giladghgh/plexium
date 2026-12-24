import { type PuzzleAPI } from "../.common/api.shared.ts";





/** Combos' part of the API: the numbers aren't secret, so the Worker checks that the moves are legal and whether they reach the target. **/
export interface CombosAPI extends PuzzleAPI {
	view: { starters:number[] ; target:number }
	log:  Move[]            // the player's working, saved as they go
	play: { moves:Move[] }  // submits these moves
}

export type Operator = "+" | "-" | "×" | "÷";

export interface Move { a:number ; op:Operator ; b:number };
