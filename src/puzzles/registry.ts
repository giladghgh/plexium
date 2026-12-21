import { lazy , type ComponentType } from "react";

import {
	METAS , PUZZLE_IDS ,
	type idPuzzle , type PuzzleMeta
} from "./meta.ts";





/** A puzzle as the browser sees it: its shared facts from Meta, plus its game. **/
export interface PuzzleDefinition extends PuzzleMeta {
	/** URL-safe id, used in the route and storage keys. */
	id: idPuzzle
	Component: ComponentType
}


/**
 *  Each puzzle's game, loaded only when someone opens that puzzle.
 *  TypeScript requires an entry here for every puzzle in Meta.
 **/
const COMPONENTS:Record<idPuzzle,ComponentType> = {
	decypher: lazy(() => import("./decypher/Decypher.tsx")),
	combos:   lazy(() => import("./combos/Combos.tsx")),
	verbatim: lazy(() => import("./verbatim/Verbatim.tsx")),
};


/** Every puzzle, in the order listed in Meta. **/
export const puzzles:PuzzleDefinition[] = PUZZLE_IDS.map((id) => ({
	id,
	...METAS[id],
	Component: COMPONENTS[id],
}));


export function getPuzzle( id:string ):PuzzleDefinition|undefined {
	return puzzles.find((p) => p.id === id)
}
