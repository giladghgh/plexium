import { lazy } from "react";

import { type PuzzleDefinition } from "../types";





export const combos:PuzzleDefinition = {
	id: "combos",
	title: "Combos",
	brief: "Reach the target number by combining the starter numbers.",
	frequency: "weekly",
	Component: lazy(() => import("./Combos.tsx")),
}
