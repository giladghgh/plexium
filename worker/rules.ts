import type { GameProgress , PuzzleAPI } from "../src/puzzles/.common/api.shared.ts";





/** A game as stored: the player's progress, plus when this server first handed the puzzle over (never sent to the browser). **/
export interface SavedGameProgress extends GameProgress { served:number }

/** A stored game of one puzzle, with its log in that puzzle's own shape. **/
export type Game<A extends PuzzleAPI> = SavedGameProgress & { log:A["log"] }

/** Fields as they arrive from the browser: any of them may be missing or the wrong type, so each must be checked before it's used. **/
export type Untrusted<T> = { [K in keyof T]?:unknown }


/**
 *  What each file in worker/puzzles/ exports by default: one puzzle's data, and its rules.
 *  index.ts handles what every puzzle shares (the clock, the time limit, saving); this is only what's particular to one puzzle.
 *  D: one game's data.
 **/
export interface Rules<A extends PuzzleAPI , D> {
	/** Every game's data, in order. Game n plays entry n, cycling when the list runs out. **/
	data: D[]
	
	/** What the browser is shown of a game: nothing that gives the answer away while the game is still on. **/
	view( datum:D , game:Game<A> ):A["view"]
	
	/** Judges one play: the game after it, or why it's refused. **/
	play( datum:D , game:Game<A> , move:Untrusted<A["play"]> ):Game<A> | string
	
	/** Only for puzzles that save the player's working as they go (Combos): the working if it's valid, otherwise null. **/
	draft?( datum:D , log:unknown ):A["log"] | null
}
