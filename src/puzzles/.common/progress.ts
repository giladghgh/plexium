import { useState , useEffect } from "react";





export default function useProgress<T extends { index:number }>( puzzle:string , restored:unknown , fresh:T ) {
	const [value,setValue] = useState<T>(
		() => (restored as T|null) ?? fresh
	);
	
	// Save to the server whenever progress changes
	useEffect(() => {
		fetch(`/api/puzzle/${puzzle}/progress`,{
			method: "POST",
			headers: { "Content-Type":"application/json" },
			body: JSON.stringify(value),
			keepalive: true,            // still sends if the player closes the tab
		}).catch(() => {});             // offline? the next change will try again
	},[puzzle,value]);
	
	return [value,setValue] as const
}
