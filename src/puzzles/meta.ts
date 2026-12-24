export type Frequency = "daily" | "weekly" | "monthly"


export interface PuzzleMeta {
	title: string
	brief: string
	frequency: Frequency
	duration: number
	flash?: readonly Flash[]
}

export interface Flash {
	name: string
	size: number
	side: "left" | "right"
	top: number
	offset?: number
	angle?: number
	opacity?: number
	blur?: number
}


/** Every live puzzle in display order. **/
export const METAS = {
	verbatim: {
		title: "Verbatim",
		brief: "Guess the secret word using letter clues.",
		frequency: "daily",
		duration: 1 * 60_000,
		flash: [
			{ name:"lightbulb1" , size:10 , side:"left" , top:55 , offset:5 },
			{ name:"hourglass3" , size:8 , side:"right" , top:15 , offset:1 , angle:35 },
			{ name:"puzzle2" , size:4 , side:"right" , top:80 , offset:15 , angle:-20 },
		],
	},
	// letterstorm: { ... },
	combos: {
		title: "Combos",
		brief: "Reach the target number by combining the starter numbers.",
		frequency: "weekly",
		duration: 2 * 60_000,
		flash: [
			{ name:"hourglass2" , size:14 , side:"right" , top:12 , angle:10 },
			{ name:"abacus1" , size:10 , side:"left"  , top:60 , offset:8 , angle:-20 },
			{ name:"die5" , size:10 , side:"left"  , top:10 , offset:30 , angle:-20 },
		],
	},
	decypher: {
		title: "Decypher",
		brief: "Crack the Caesar-encrypted phrase.",
		frequency: "monthly",
		duration: 3 * 60_000,
		flash: [
			{ name:"key1" , size:10 , side:"left" , top:55 , offset:5 },
			{ name:"hourglass2" , size:4 , side:"right" , top:80 , offset:15 , angle:-655 },
			{ name:"abacus2" , size:3 , side:"right" , top:35 , offset:20 , angle:-15 },
		],
	},
} as const satisfies Record<string,PuzzleMeta>


/** "decypher" | "combos" | ... (grows automatically as puzzles are added to Meta) **/
export type idPuzzle = keyof typeof METAS

export const PUZZLE_IDS = Object.keys(METAS) as idPuzzle[]


/** Checks that a string from a URL is a real puzzle id. **/
export function isPuzzleId( id:string ):id is idPuzzle {
	return Object.hasOwn(METAS,id)
}
