import { useState , useEffect , useRef } from "react";

import { type GameProgress } from "./api.shared.ts";
import { restart } from "./TimerLogic.ts";

import { type idPuzzle } from "../meta.ts";





export default function useProgress<T extends GameProgress>( puzzle:idPuzzle , found:unknown , fresh:T ) {
	const [value,setValue] = useState<T>(() => {
		const saved = found as T|null;
		return saved ? { ...saved , timer:restart(saved.timer) } : fresh      // the server's clock, carried on from this device's clock
	});
	
	const lastSaved = useRef(JSON.stringify(value));
	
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
	
	return [value,setValue] as const
}
