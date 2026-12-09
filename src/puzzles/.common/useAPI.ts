import { useState , useEffect , useCallback } from "react";





type FetchState<T> =
	| { status:"loading" }
	| { status:"error" ; error:Error }
	| { status:"ready" ; delay:number ; data:T }     // delay = diff between server's and user's clocks


const MAX_TIMEOUT = 2_147_483_647;


function useFetch<T extends { now:number }>( path:string ) {
	const [state,setState] = useState<FetchState<T>>({ status:"loading" });
	const [attempt,setAttempt] = useState(0);
	
	const refetch = useCallback(() => setAttempt((n) => n+1),[]);
	
	useEffect(() => {
		setState({ status:"loading" });
		
		const ctrl = new AbortController();     // enables cleanup later
		
		fetch( path , {signal:ctrl.signal} )
			.then((r) => {
				if (!r.ok) throw new Error("HTTP" + r.status)
				return r.json() as Promise<T>
			})
			.then((data) => setState({ status:"ready" , data , delay:data.now - Date.now() }))
			.catch((error) => { if (!ctrl.signal.aborted) setState({ status:"error" , error }) })
		;
		
		return () => ctrl.abort();              // cleanup
	},[path,attempt]);
	
	return { ...state , refetch }
}


/**
 *  Enforces auto-fetching when puzzle reiterates.
 *  So I schedule a refetch with setTimeout(), but its waiting time is capped at ~25 days (ms stored as 32-bit int).
 *  If timeout can't outlast iteration release (i.e. for monthly games), it awaits timeout then adds 25 days again.
**/
function useRefetch( until:number|null , delay:number , refetch:() => void ) {
	useEffect(() => {
		if (until === null) return
		
		let id = 0;
		const schedule = () => {
			const ms = until - (Date.now() + delay) + 5000;    // +5s so we're safely past the reset
			if (ms <= 0) {
				refetch();
				return
			}
			id = window.setTimeout(schedule,Math.min(ms,MAX_TIMEOUT));
		};
		schedule();
		
		return () => window.clearTimeout(id);
	},[until,delay,refetch]);
}


/**
 *  Attempts to fetch, otherwise reattempts.
**/
export default function useAPI<T extends { now:number ; until:number }>( path:string ) {
	const api = useFetch<T>(path);
	
	useRefetch(
		api.status === "ready" ? api.data.until : null,
		api.status === "ready" ? api.delay : 0,
		api.refetch
	);
	
	return api
}
