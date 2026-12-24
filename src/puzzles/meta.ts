export type Frequency = "daily" | "weekly" | "monthly"


export interface PuzzleMeta {
	title: string
	brief: string
	frequency: Frequency
	duration: number
}


/** Every live puzzle in display order. **/
export const METAS = {
	verbatim: {
		title: "Verbatim",
		brief: "Guess the secret word using letter clues.",
		frequency: "daily",
		duration: 1 * 60_000,
	},
	// letterstorm: { ... },
	combos: {
		title: "Combos",
		brief: "Reach the target number by combining the starter numbers.",
		frequency: "weekly",
		duration: 2 * 60_000,
	},
	decypher: {
		title: "Decypher",
		brief: "Crack the Caesar-encrypted phrase.",
		frequency: "monthly",
		duration: 3 * 60_000,
	},
} as const satisfies Record<string,PuzzleMeta>


/** "decypher" | "combos" | ... (grows automatically as puzzles are added to Meta) **/
export type idPuzzle = keyof typeof METAS

export const PUZZLE_IDS = Object.keys(METAS) as idPuzzle[]


/** Checks that a string from a URL is a real puzzle id. **/
export function isPuzzleId( id:string ):id is idPuzzle {
	return Object.hasOwn(METAS,id)
}
