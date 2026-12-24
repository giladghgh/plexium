/**
 *  The shape of everything sent between the Worker and the browser, for every puzzle.
 *  Both sides import this file, so a change here is checked on both.
 *  No React or browser-only imports: the Worker imports this file.
 *  Each puzzle's own part (its view, log and plays) extends PuzzleAPI in its folder's types.shared.ts.
 **/

import { type idPuzzle } from "../meta.ts";

import { type TimerState } from "./TimerLogic.ts";





// ─── EACH PUZZLE (what the browser is shown, keeps, and sends to be judged) ─

/** What every puzzle's part of the API has, e.g. DecypherAPI in decypher/types.shared.ts. The puzzle's data itself stays in the Worker. **/
export interface PuzzleAPI {
	view: object            // what the browser is shown of a game: enough to draw it, never the answer while it's on
	log:  unknown           // what a game keeps of the player's moves, saved with their progress
	play: object            // what the browser sends for the Worker to judge
}


/** What the browser can send to be judged: one of the puzzle's own plays, or word that its clock ran out. **/
export type Play<A extends PuzzleAPI> = A["play"] | { timeout:true }



// ─── GET /api/puzzle/<id> ──────────────────────────────────────────────────

/** Saved progress in a specific game (i.e. one instance of a puzzle) **/
export interface GameProgress {
	index: number
	timer: TimerState
	log: unknown            // to be specified in each puzzle's code
	fin: boolean
	win: boolean
}

// used by puzzlecards
export type GameProgressSummary = Partial<Record<idPuzzle,Pick<GameProgress,"fin"|"win"|"timer">>>

/** Metadata about a specific game (i.e. one instance of a puzzle). V: what the puzzle shows (its API's view). **/
export interface GameMetadata<V> {
	index: number
	now:   number
	until: number
	view:  V
	found: GameProgress
}



// ─── POST /api/puzzle/<id>/progress  (the clock, and Combos' working) ─────

export type SaveProgressResponse =
	| { ok:true }
	| { error:string }



// ─── POST /api/puzzle/<id>/play  (judged by the Worker) ───────────────────

/** The game as the Worker has it after judging a play. A refusal sends it too (with the reason), so the browser can catch up. **/
export interface PlayResponse<V> {
	found: GameProgress
	view:  V
	error?: string
}
