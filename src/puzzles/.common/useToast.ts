import { useState , useEffect , useCallback } from "react";





/* TODO: show toast maths using Consolas */
export default function useToast( ms=2000 ) {
	const [toast,setToast] = useState<{ text:string ; id:number }|null>(null);
	
	const show = useCallback((text:string) => {
		if (text) setToast({ text , id:Date.now() })
	},[]);
	
	useEffect(() => {
		if (!toast) return
		const id = window.setTimeout(() => setToast(null),ms);
		return () => window.clearTimeout(id);
	},[toast,ms]);
	
	return [toast,show] as const
}