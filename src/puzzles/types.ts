import { type ComponentType } from "react";





export type Frequency = "daily" | "weekly" | "monthly"

export interface PuzzleDefinition {
	/** URL-safe id, used in the route and storage keys. */
	id: string
	title: string
	brief: string
	frequency: Frequency
	Component: ComponentType
}
