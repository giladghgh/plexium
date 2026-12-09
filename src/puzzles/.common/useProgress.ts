import { useState , useEffect , useRef } from "react";

import { type idPuzzle } from "../meta.ts";





export default function useProgress<T extends { index:number }>( puzzle:idPuzzle , found:unknown , fresh:T ) {
	const [value,setValue] = useState<T>(
		() => (found as T|null) ?? fresh
	);
	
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
