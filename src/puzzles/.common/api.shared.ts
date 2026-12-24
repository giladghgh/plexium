/**
 *  The shape of everything sent between the Worker and the browser.
 *  Both sides import this file, so a change here is checked on both.
 *  No React or browser-only imports: the Worker imports this file.
 **/

import { type idPuzzle } from "../meta.ts";

import { type TimerState } from "./TimerLogic.ts";





// ─── PUZZLE DATA (one entry per puzzle, matching its data.json) ────────────

export interface VerbatimDatum { word:string }
export interface DecypherDatum { plain:string ; shift:number ; hint:string }
export interface CombosDatum   { starters:number[] ; target:number }

/** Which kind of datum each puzzle sends. TypeScript requires every puzzle in Meta to appear here. **/
export type Datums = {
	verbatim: VerbatimDatum
	decypher: DecypherDatum
	combos:   CombosDatum
}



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

/** Metadata about a specific game (i.e. one instance of a puzzle) **/
export interface GameMetadata<P extends idPuzzle> {
	index: number
	now:   number
	until: number
	datum: Datums[P]
	found: GameProgress|null
}



// ─── POST /api/puzzle/<id>/progress ────────────────────────────────────────

export type SaveProgressResponse =
	| { ok:true }
	| { error:string }