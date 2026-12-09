/**
 *  The shape of everything sent between the Worker and the browser.
 *  Both sides import this file, so a change here is checked on both.
 *  No React or browser-only imports: the Worker imports this file.
 **/

import { type idPuzzle } from "../meta.ts";     // or catalogue.ts, if you renamed it





// ─── PUZZLE DATA (one entry per puzzle, matching its data.server.json) ────────────

export interface DecypherDatum { plain:string ; shift:number ; hint:string }
export interface CombosDatum   { starters:number[] ; target:number }

/** Which kind of datum each puzzle sends. TypeScript requires every puzzle in Meta to appear here. **/
export type Datums = {
	decypher: DecypherDatum
	combos:   CombosDatum
}



// ─── GET /api/puzzle/<id> ──────────────────────────────────────────────────

/** What every game's saved progress has at minimum. The rest is up to each game. **/
export interface SavedProgress { index:number }

export interface PuzzleResponse<P extends idPuzzle> {
	index: number
	now:   number
	until: number
	datum: Datums[P]
	found: SavedProgress|null
}



// ─── POST /api/puzzle/<id>/progress ────────────────────────────────────────

export type SaveProgressResponse =
	| { ok:true }
	| { error:string }