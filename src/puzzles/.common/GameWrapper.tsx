import { type ComponentType } from "react";

import { type idPuzzle } from "../meta.ts";

import type { PuzzleResponse , Datums } from "../.common/api.shared.ts";

import useAPI from "./useAPI.ts";





export interface Payload<D> { index:number ; now:number ; until:number ; datum:D ; found:unknown }
export interface GameProps<P extends idPuzzle> { index:number ; datum:Datums[P] ; until:number ; delay:number ; found:unknown }


export default function GameWrapper<P extends idPuzzle>({ puzzle , Game }:{ puzzle:P ; Game:ComponentType<GameProps<P>> }) {
	const api = useAPI<PuzzleResponse<P>>(`/api/puzzle/${puzzle}`);
	
	switch (api.status) {
		case "loading":
			return <p className="loading">Loading puzzle...</p>
		case "error":
			return <p className="error">Couldn't load the puzzle.</p>
		case "ready":
			return <Game
				index={api.data.index}
				datum={api.data.datum}
				until={api.data.until}
				found={api.data.found}
				delay={api.delay}
			/>
	}
}
