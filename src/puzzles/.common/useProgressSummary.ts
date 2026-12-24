import { useEffect , useState } from "react";

import { type GameProgressSummary } from ":/puzzles/.common/api.shared.ts";

import { restart } from ":/puzzles/.common/TimerLogic.ts";





/** This player's progress in every puzzle's current game (undefined until it has loaded), refreshed whenever they come back to the tab. **/
export default function useProgressSummary():GameProgressSummary | undefined {
	const [summary,setSummary] = useState<GameProgressSummary>();
	
	useEffect(() => {
		const load = () => fetch("/api/progress")
			.then((r) => r.ok ? r.json() : {})
			.then((games:GameProgressSummary) => setSummary(Object.fromEntries(
				Object.entries(games).map(([id,game]) => [id , game && { ...game , timer:restart(game.timer) }])      // carry each clock on from this device's clock
			)))
			.catch(() => setSummary({}));           // offline or API down: show the cards as unplayed rather than blank forever
		
		load();
		window.addEventListener("focus",load);
		return () => window.removeEventListener("focus",load)
	},[]);
	
	return summary
}