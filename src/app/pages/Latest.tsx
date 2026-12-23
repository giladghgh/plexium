import { useState } from "react";

import Puzzlecard from "../components/Puzzlecard.tsx";
import SearchBox from "../components/SearchBox.tsx";
import Decor from ":/app/components/Decor.tsx";

import { puzzles } from ":/puzzles/registry.ts";

import useProgressSummary from ":/puzzles/.common/useProgressSummary.ts";





export default function Latest() {
	const [query,setQuery] = useState("");
	
	const q = query.trim().toLowerCase();
	const searchResults = puzzles.filter((p) =>
		!q || [p.title , p.brief , p.frequency].some((s) => s.toLowerCase().includes(q))
	);
	
	const progress = useProgressSummary();
	
	return (
		<>
			<Decor flash={[
				{ name:"maze1" , size:10 , side:"right" , top:55 , offset:3 },
				{ name:"puzzle4" , size:12 , side:"left" , top:65 , angle:-35 },
				{ name:"die1" , size:10 , side:"left" , top:3 , offset:15 , angle:25 },
			]} />
			
			<section>
				<h1 className="title">
					Latest puzzles
				</h1>
				<div className="fright">
					<SearchBox value={query} onChange={setQuery}/>
				</div>
				<p className="mute">
					Pfft, good luck...
				</p>
			</section>

			<section className="cards">
				{searchResults.map((p) => (
					<Puzzlecard
						key={p.id}
						puzzle={p}
						progress={progress?.[p.id]}
						loading={!progress}
					/>
				))}
			</section>
			
			{searchResults.length === 0 && (
				<p className="mute">Nothing matches "{query.trim()}".</p>
			)}
		</>
	)
}