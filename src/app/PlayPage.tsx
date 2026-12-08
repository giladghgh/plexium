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
		<section>
			<h1 className="title">{puzzle.title}</h1>
			<Link to="/latest" className="link">
				← Latest puzzles
			</Link>
			<Suspense fallback={<p className="tarry">Fetching...</p>}>
				<Component />
			</Suspense>
		</section>
	)
}
