import { Suspense } from "react";
import { Link , useParams } from "react-router-dom";

import { getPuzzle } from "../puzzles/registry";





export default function PlayPage() {
	const { id } = useParams()
	const puzzle = id
		? getPuzzle(id)
		: undefined
	
	if (!puzzle) {
		return (
			<div>
				<h1>Hmm, that puzzle doesn't seem to exist.</h1>
				<Link to="/" className="link">← Let's go home.</Link>
			</div>
		)
	}
	
	const { Component } = puzzle
	return (
		<>
			{/* facilitates view transition */}
			<div className="trans-surface" style={{viewTransitionName:`puzzlecard-${puzzle.id}`}} />
			
			<section>
				<h1 className="title">
					<span className="trans-title" style={{viewTransitionName:`title-${puzzle.id}`}}>
						{puzzle.title}
					</span>
				</h1>
				<Link to="/latest" className="link" viewTransition>
					← Latest puzzles
				</Link>
				<Suspense fallback={<p className="tarry">Fetching...</p>}>
					<Component />
				</Suspense>
			</section>
		</>
	)
}
