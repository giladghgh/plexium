import { useEffect , useState } from "react";

import { type GameProgressSummary } from ":/puzzles/.common/api.shared.ts";





/** This player's progress in every puzzle's current game, refreshed whenever they come back to the tab. **/
export default function useProgressSummary():GameProgressSummary {
	const [summary,setSummary] = useState<GameProgressSummary>({});
	
	useEffect(() => {
		const load = () => fetch("/api/progress")
			.then((r) => r.ok ? r.json() : {})
			.then(setSummary)
			.catch(() => {});                       // offline or API down: cards just show as unplayed
		
		load();
		window.addEventListener("focus",load);      // e.g. coming back the next day, after a puzzle has reset
		return () => window.removeEventListener("focus",load)
	},[]);
	
	return summary
}
