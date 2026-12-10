import { Link } from "react-router-dom";

import Puzzlecard from "./components/Puzzlecard.tsx";
import { puzzles } from "../puzzles/registry";





export default function Latest() {
	return (
		<>
			<section>
				<h1 className="title">
					Latest puzzles
				</h1>
				<Link to="/" className="link">
					← Home
				</Link>
				<p className="subtitle">
					Pfft, good luck...
				</p>
			</section>
			
			<section className="puzzlecards">
				{puzzles.map((p,i) => (
					<Puzzlecard
						key={i}
						puzzle={p}
					/>
				))}
			</section>
		</>
	)
}
