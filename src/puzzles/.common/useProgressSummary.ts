import { useEffect , useState } from "react";

import { type GameProgressSummary } from ":/puzzles/.common/api.shared.ts";





/** This player's progress in every puzzle's current game (undefined until it has loaded), refreshed whenever they come back to the tab. **/
export default function useProgressSummary():GameProgressSummary | undefined {
	const [summary,setSummary] = useState<GameProgressSummary>();
	
	useEffect(() => {
		const load = () => fetch("/api/progress")
			.then((r) => r.ok ? r.json() : {})
			.then(setSummary)
			.catch(() => setSummary({}));           // offline or API down: show the cards as unplayed rather than blank forever
		
		load();
		window.addEventListener("focus",load);
		return () => window.removeEventListener("focus",load)
	},[]);
	
	return summary
}