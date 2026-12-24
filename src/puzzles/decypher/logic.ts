import { METAS } from "../meta.ts";





export const MAX_DURATION = METAS.decypher.duration;        // 3 minutes
export const MAX_GUESSES = 3;


const A = "A".charCodeAt(0);


/** Shift every letter by constant amount (+ or -), leaving non-letters as is **/
export function encode( text:string , shift:number ):string {
	const s = ((shift % 26) + 26) % 26;
	
	return text
		.toUpperCase()
		.replace(/[A-Z]/g, (char) => String.fromCharCode(((char.charCodeAt(0) - A + s) % 26) + A))
}

/** Compare texts disregarding case, punctuation, and spacing **/
export function isCorrect(guess:string , answer:string):boolean {
	function strip(text:string) {
		return text.toUpperCase().replace(/[^A-Z0-9]/g,"");
	}
	
	return strip(guess) === strip(answer)
}
