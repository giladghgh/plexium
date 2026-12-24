import { type Rules } from "../rules.ts";

import data from "./decypher.json";

import { type DecypherAPI } from "../../src/puzzles/decypher/types.shared.ts";





/** One game's phrase, the shift that encrypts it, and a hint. **/
interface Datum { plain:string ; shift:number ; hint:string }

const GUESSES = 3;          // guesses allowed per game

const A = "A".charCodeAt(0);


/** Shift every letter by constant amount (+ or -), leaving non-letters as is **/
function encode( text:string , shift:number ):string {
	const s = ((shift % 26) + 26) % 26;
	
	return text
		.toUpperCase()
		.replace(/[A-Z]/g, (char) => String.fromCharCode(((char.charCodeAt(0) - A + s) % 26) + A))
}

/** Compare texts disregarding case, punctuation, and spacing **/
function isCorrect( guess:string , answer:string ):boolean {
	function strip( text:string ) {
		return text.toUpperCase().replace(/[^A-Z0-9]/g,"");
	}
	
	return strip(guess) === strip(answer)
}


export default {
	data,
	
	view: ( datum , game ):DecypherAPI["view"] => ({            // its type written out, so a field the browser doesn't expect is an error
		cipher: encode(datum.plain,datum.shift),
		hint: datum.hint,
		guesses: GUESSES,
		solution: game.fin ? datum.plain : undefined,           // the answer, once there's nothing left to guess
	}),
	
	play( datum , game , { guess } ) {
		if (typeof guess !== "string" || guess.trim() === "" || guess.length > 200) return "Invalid guess"
		
		const log = [...game.log , guess.trim().toUpperCase()];
		const win = isCorrect(guess,datum.plain);
		
		return { ...game , log , fin:win || log.length >= GUESSES , win }
	},
} satisfies Rules<DecypherAPI,Datum>;
