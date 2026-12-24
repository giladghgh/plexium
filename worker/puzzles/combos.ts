import { type Rules } from "../rules.ts";

import data from "./combos.json";

import type { CombosAPI , Operator , Move } from "../../src/puzzles/combos/types.shared.ts";
import {
	OPERATORS ,
	toTile , combine , reform ,
} from "../../src/puzzles/combos/logic.ts";       // the same moves the browser plays by





/** One game's starter numbers and target. **/
interface Datum { starters:number[] ; target:number }


function isMove( move:unknown ):move is Move {
	const { a , op , b } = (move ?? {}) as Record<string,unknown>;
	return Number.isInteger(a) && Number.isInteger(b) && OPERATORS.includes(op as Operator)
}

/** The moves, if each one is legal in turn from the starters (null if any isn't). **/
function checked( { starters }:Datum , log:unknown ):Move[] | null {
	if (!Array.isArray(log) || log.length >= starters.length) return null        // n starters allow at most n-1 moves
	
	let tiles = starters.map(toTile);
	for (const [k,move] of log.entries()) {
		const result = isMove(move) && combine(tiles,move,starters.length + k);
		if (!result || !result.ok) return null
		tiles = result.tiles;
	}
	return log
}


export default {
	data,
	
	view: ( { starters , target } ):CombosAPI["view"] => ({ starters , target }),
	
	draft: checked,
	
	play( datum , game , { moves } ) {
		const valid = checked(datum,moves);
		if (!valid) return "Invalid moves"
		
		const made = reform(datum.starters,valid).tiles.filter((t) => t.id >= datum.starters.length);     // numbers made, after the last move
		return { ...game , log:valid , fin:true , win:made.some((t) => t.value === datum.target) }
	},
} satisfies Rules<CombosAPI,Datum>;
