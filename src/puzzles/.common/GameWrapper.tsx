import { type ComponentType } from "react";

import { useAPI , useRefetch } from "./api.ts";





export interface Payload<D> { index:number ; now:number ; until:number ; datum:D ; restored:unknown }
export interface GameProps<D> { index:number ; datum:D ; until:number ; delay:number ; restored:unknown }


export default function GameWrapper<D>({ path , Game }:{ path:string ; Game:ComponentType<GameProps<D>> }) {
	const api = useAPI<Payload<D>>(path);
	
	useRefetch(
		api.status === "ready" ? api.data.until : null,
		api.status === "ready" ? api.delay : 0,
		api.refetch
	);
	
	switch (api.status) {
		case "loading":
			return <p className="tarry">Loading puzzle...</p>
		case "error":
			return <p className="error">Couldn't load the puzzle.</p>
		case "ready":
			return <Game
				index={api.data.index}
				datum={api.data.datum}
				until={api.data.until}
				delay={api.delay}
				restored={api.data.restored}
			/>
	}
}