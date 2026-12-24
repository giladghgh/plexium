import { useState , useEffect , useRef , useCallback } from "react";

import { type GameProgress , type PuzzleAPI , type Play , type PlayResponse } from "./api.shared.ts";
import { restart } from "./TimerLogic.ts";

import { type idPuzzle } from "../meta.ts";





/** Sends one play to the Worker to be judged. Resolves to the game as the Worker then has it, which a refusal sends too. **/
async function play<A extends PuzzleAPI>( puzzle:idPuzzle , index:number , move:Play<A> ):Promise<PlayResponse<A["view"]>> {
	const response = await fetch(`/api/puzzle/${puzzle}/play`,{
		method: "POST",
		headers: { "Content-Type":"application/json" },
		body: JSON.stringify({ index , ...move }),
	});
	const judged = await response.json() as Partial<PlayResponse<A["view"]>>;
	if (!judged.found || !judged.view) throw new Error(judged.error ?? "HTTP " + response.status)
	return judged as PlayResponse<A["view"]>
}


/**
 *  The player's game, kept in step with the Worker.
 *  Changes made with set (the clock, and Combos' working) are saved as they happen. Plays sent with judge
 *  wait for the Worker's verdict, which then replaces the game; view is what the Worker shows of the puzzle.
 **/
export default function useProgress<T extends GameProgress , A extends PuzzleAPI>( puzzle:idPuzzle , found:unknown , fresh:T , shown:A["view"] ) {
	const [value,setValue] = useState<T>(() => {
		const saved = found as T|null;
		return saved ? { ...saved , timer:restart(saved.timer) } : fresh      // the server's clock, carried on from this device's clock
	});
	const [view,setView] = useState(shown);
	
	const lastSaved = useRef(JSON.stringify(value));
	const queue = useRef<Promise<void>>(Promise.resolve());     // plays go to the Worker one at a time, in order
	
	useEffect(() => {
		const body = JSON.stringify(value);
		if (body === lastSaved.current) return      // nothing new: skip the write
		
		lastSaved.current = body;
		fetch(`/api/puzzle/${puzzle}/progress`,{
			method: "POST",
			headers: { "Content-Type":"application/json" },
			body,
			keepalive: true,
		}).catch(() => {});
	},[puzzle,value]);
	
	/** Sends a play to the Worker (after any still on their way), then shows the game as the Worker judged it. Rejects if it didn't get through. **/
	const judge = useCallback(( move:Play<A> ) => {
		const send = () => play<A>(puzzle,fresh.index,move).then(({ found , view }) => {
			const game = { ...found , timer:restart(found.timer) } as T;
			lastSaved.current = JSON.stringify(game);       // the Worker already has this: don't send it back
			setValue(game);
			setView(view);
		});
		
		queue.current = queue.current.then(send,send);
		return queue.current
	},[puzzle,fresh.index]);
	
	return [value,setValue,judge,view] as const
}
