import { useState , useCallback } from "react";





const PREFIX = "PLEXIUM:";


function set<T>(key:string , value:T):void {
	try {
		window.localStorage.setItem(PREFIX+key , JSON.stringify(value));
	} catch {
		// Silent fail if storage unavailable (incognito mode, quota full, etc.)
	}
}

function get<T>(key:string , fallback:T):T {
	try {
		const raw = window.localStorage.getItem(PREFIX+key);
		return raw === null
			? fallback
			: JSON.parse(raw) as T
	} catch {
		return fallback;
	}
}

export default function useLocalStorage<T>(key:string , initial:T) {
	const [value,setValue] = useState<T>(() => get(key,initial));
	
	const apply = useCallback((next:T | ((prev:T) => T)) => {           // accepts either a value <T>, or any function that returns a value <T>
		setValue((prev) => {
			const resolved = typeof(next) === "function"
				? (next as (p:T) => T)(prev)                            // if next is a function, runs it with argument prev
				: next                                                  // if not, next is already the value we want
			
			set(key,resolved);
			
			return resolved
		})
	},[key])
	
	return [value,apply] as const
}
