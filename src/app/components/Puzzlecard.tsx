import { Link , useLocation } from "react-router-dom";

import { type Frequency } from ":/puzzles/meta.ts";
import { type PuzzleDefinition } from ":/puzzles/registry.ts";
import { type GameProgressSummary } from ":/puzzles/.common/api.shared.ts";
import Countdown from ":/puzzles/.common/Countdown.tsx";
import { msToReset } from ":/puzzles/.common/CountdownLogic.ts";





export function FrequencySticker({ frequency }: { frequency:Frequency }) {
	let cname = "frequency-sticker";
	switch (frequency) {
		case "weekly":
			cname += " w"
			break;
		case "monthly":
			cname += " m"
			break;
		case "daily":
			cname += " d"
			break;
	}
	
	return (
		<span className={cname}>{frequency}</span>
	);
}

export function Potentialcard({ name , brief , frequency }:{ name:string , brief:string , frequency:Frequency }) {
	return (
		<div className="potentialcard">
			<h2>{name}</h2>
			<p>{brief}</p>
			<FrequencySticker frequency={frequency}/>
		</div>
	)
}

export default function Puzzlecard({ puzzle , progress , loading=false }:{ puzzle:PuzzleDefinition ; progress?:GameProgressSummary[keyof GameProgressSummary] ; loading?:boolean }) {	const { pathname } = useLocation();
	
	return (
		<div className="card-holder">
			<Link
				to={`/play/${puzzle.id}`}
				state={{from:pathname}}
				className={["puzzlecard" , progress && (progress.fin ? "done" : "started") , progress?.win && "won"].filter(Boolean).join(" ")}
				style={{viewTransitionName:`puzzlecard-${puzzle.id}`}}
				viewTransition
			>
				<h2>
					<span className="trans-title" style={{viewTransitionName:`title-${puzzle.id}`}}>
						{puzzle.title}
					</span>
				</h2>
				{loading
					? <p className="fetching">{puzzle.brief}</p>
					: progress?.fin
						? <Countdown until={Date.now() + msToReset(puzzle.frequency)} delay={0}/>
						: <p>{progress ? <i>Pick up where you left off.</i> : puzzle.brief}</p>
				}
				<FrequencySticker frequency={puzzle.frequency}/>
			</Link>
		</div>
	);
}