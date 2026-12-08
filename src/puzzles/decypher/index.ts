import { lazy } from "react";

import { type PuzzleDefinition } from "../types";





export const decypher:PuzzleDefinition = {
	id: "decypher",
	title: "Decypher",
	brief: "Crack the Caesar-encrypted phrase.",
	frequency: "monthly",
	Component: lazy(() => import("./Decypher.tsx")),
}
