import { Link } from "react-router-dom";

import { type Frequency } from ":/puzzles/meta.ts";
import { type PuzzleDefinition } from ":/puzzles/registry.ts";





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

export function Puzzlepotential({ name , brief , frequency }:{ name:string , brief:string , frequency:Frequency }) {
	return (
		<div className="puzzlepotential">
			<h2>{name}</h2>
			<p>{brief}</p>
			<FrequencySticker frequency={frequency}/>
		</div>
	)
}

export default function Puzzlecard({ puzzle }:{ puzzle:PuzzleDefinition }) {
	return (
		<Link
			to={`/play/${puzzle.id}`}
			className="puzzlecard"
			style={{viewTransitionName:`puzzlecard-${puzzle.id}`}}
			viewTransition
		>
			<h2>
				<span className="trans-title" style={{viewTransitionName:`title-${puzzle.id}`}}>
					{puzzle.title}
				</span>
			</h2>
			<p>{puzzle.brief}</p>
			<FrequencySticker frequency={puzzle.frequency}/>
		</Link>
	);
}

