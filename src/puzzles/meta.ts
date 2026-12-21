export type Frequency = "daily" | "weekly" | "monthly"


export interface PuzzleMeta {
	title: string
	brief: string
	frequency: Frequency
}


/** Every live puzzle in display order. **/
export const METAS = {
	verbatim: {
		title: "Verbatim",
		brief: "Guess the secret word using letter and placement clues.",
		frequency: "daily",
	},
	// letterstorm: { ... },
	combos: {
		title: "Combos",
		brief: "Reach the target number by combining the starter numbers.",
		frequency: "weekly",
	},
	decypher: {
		title: "Decypher",
		brief: "Crack the Caesar-encrypted phrase.",
		frequency: "monthly",
	},
} as const satisfies Record<string,PuzzleMeta>


/** "decypher" | "combos" | ... (grows automatically as puzzles are added to Meta) **/
export type idPuzzle = keyof typeof METAS

export const PUZZLE_IDS = Object.keys(METAS) as idPuzzle[]


/** Checks that a string from a URL is a real puzzle id. **/
export function isPuzzleId( id:string ):id is idPuzzle {
	return Object.hasOwn(METAS,id)
}
