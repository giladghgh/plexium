import { Link } from "react-router-dom";

import Puzzlecard , { Puzzlepotential } from "./components/Puzzlecard.tsx";
import { puzzles } from "../puzzles/registry";





export default function Home() {
	return (
		<>
			<section className="hero">
				<p className="eyebrow">
					BITE-SIZED BRAIN BOGGLERS
				</p>
				<h1 className="title">
					WELCOME TO <span className="accent">PLEXIUM</span>.
				</h1>
				{/*<p className="subtitle">*/}
				{/*	New puzzles on a daily, weekly, or monthly rhythm.*/}
				{/*	<br/>*/}
				{/*	No ads, no riff raff, no account needed.*/}
				{/*</p>*/}
				<div className="buttons">
					<Link to="/latest" className="button">PLAY THE LATEST</Link>
					<Link to="/guidance" className="button bald">HOW IT WORKS</Link>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="section-head">
					<h3>Available now</h3>
					<Link to="/latest" className="link">See latest →</Link>
				</div>
				<div className="section-grid">
					<Puzzlecard puzzle={puzzles[0]}/>
					<Puzzlecard puzzle={puzzles[1]}/>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="section-head">
					<h3>Coming soon</h3>
				</div>
				<div className="section-grid">
					<Puzzlepotential
						name="Verbatim"
						brief="Infer the secret words using clues about letters and their positions."
						frequency="daily"
					/>
					<Puzzlepotential
						name="Paces"
						brief="Morph one word to another using the fewest changes."
						frequency="daily"
					/>
					<Puzzlepotential
						name="Letterstorm"
						brief="Complete as many word puzzles in a limited time."
						frequency="weekly"
					/>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="section-head">
					<h3>Get started</h3>
					<Link to="/guidance" className="link">Further details →</Link>
				</div>
				<ol className="get-started">
					<li>
						<h3>Pick a puzzle</h3>
						<p className="mute">Find your forte (if you have one) and test it with one of my puzzles.</p>
					</li>
					<li>
						<h3>Beat the puzzle</h3>
						<p className="mute">Some puzzles reward deliberation, others reward speed. Unlucky for you either way.</p>
					</li>
					<li>
						<h3>Try it again</h3>
						<p className="mute">Come back when the puzzle refreshes, just make sure you practice in the meantime.</p>
					</li>
				</ol>
			</section>
		</>
	)
}
