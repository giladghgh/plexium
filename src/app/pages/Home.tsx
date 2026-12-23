import { Link } from "react-router-dom";

import Puzzlecard , { Potentialcard } from "../components/Puzzlecard.tsx";
import Decor from "../components/Decor.tsx";

import { puzzles } from ":/puzzles/registry.ts";

import useProgressSummary from ":/puzzles/.common/useProgressSummary.ts";




export default function Home() {
	const progress = useProgressSummary();
	
	return (
		<>
			<Decor flash={[
				{ name:"puzzle1" , size:15 , side:"right" , top:10 , angle:8 },
				{ name:"puzzle5" , size:18 , side:"left" , top:55 , offset:20 , angle:-10 },
				{ name:"hourglass1" , size:10 , side:"left" , top:3 , offset:10 , angle:-15 },
			]} />
			
			<section className="hero">
				<p className="eyebrow">
					BITE-SIZED BRAIN BOGGLERS
				</p>
				<h1 className="title">
					WELCOME TO <span className="accent">PLEXIUM</span>.
				</h1>
				<div className="buttons">
					<Link to="/latest" className="button">PLAY THE LATEST</Link>
					<Link to="/guidance" className="button bald">HOW IT WORKS</Link>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="mini-title">
					<h3>Available now</h3>
					<Link to="/latest" className="link">
						See latest →
					</Link>
				</div>
				<div className="mini-cards">
					<Puzzlecard
						puzzle={puzzles[0]}
						progress={progress?.[puzzles[0].id]}
						loading={!progress}
					/>
					<Puzzlecard
						puzzle={puzzles[1]}
						progress={progress?.[puzzles[1].id]}
						loading={!progress}
					/>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="mini-title">
					<h3>Coming soon</h3>
				</div>
				<div className="mini-cards">
					<Potentialcard
						name="Paces"
						brief="Morph one word to another using the fewest changes."
						frequency="daily"
					/>
					<Potentialcard
						name="Letterstorm"
						brief="Complete as many word puzzles in a limited time."
						frequency="weekly"
					/>
				</div>
			</section>
			
			<div className="gap-2"/>
			
			<section>
				<div className="mini-title">
					<h3>Get started</h3>
					<Link to="/guidance" className="link">Further details →</Link>
				</div>
				<ol className="get-started">
					<li>
						<h3>Pick a puzzle</h3>
						<p className="mute">Find your forte and test it. If you have one.</p>
					</li>
					<li>
						<h3>Beat the puzzle</h3>
						<p className="mute">Some puzzles reward deliberation, others reward speed. Either way, unlucky for you.</p>
					</li>
					<li>
						<h3>Try it again</h3>
						<p className="mute">Come back when the puzzle refreshes. Just make sure you actually practice in the meantime.</p>
					</li>
				</ol>
			</section>
		</>
	)
}
