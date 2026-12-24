import { type ComponentType } from "react";

import { type idPuzzle } from "../meta.ts";

import { type GameMetadata } from "../.common/api.shared.ts";

import useAPI from "./useAPI.ts";





/** V: what the puzzle shows of a game (its API's view, e.g. DecypherAPI["view"]) **/
export interface GameProps<V> { index:number ; view:V ; until:number ; delay:number ; found:unknown }


export default function GameWrapper<V>({ puzzle , Game }:{ puzzle:idPuzzle ; Game:ComponentType<GameProps<V>> }) {
	const api = useAPI<GameMetadata<V>>(`/api/puzzle/${puzzle}`);
	
	switch (api.status) {
		case "loading":
			return <p className="loading">Loading puzzle...</p>
		case "error":
			return <p className="error">Couldn't load the puzzle.</p>
		case "ready":
			return <Game
				index={api.data.index}
				view={api.data.view}
				until={api.data.until}
				found={api.data.found}
				delay={api.delay}
			/>
	}
}
