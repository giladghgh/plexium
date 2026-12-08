import { decypher } from "./decypher";
import { combos } from "./combos";               // Numbers round from Countdown
// import { letterstorm } from "./letterstorm";            // solve short word game in quick succession (e.g. anagram)
// import { verbatim } from "./poker";           // Wordle from 4-8 characters

import { type PuzzleDefinition } from "./types";





export const puzzles:PuzzleDefinition[] = [
	decypher
	,combos
	// ,letterstorm
	// ,verbatim
]

export function getPuzzle(id:string):PuzzleDefinition|undefined {
	return puzzles.find((p) => p.id === id)
}
