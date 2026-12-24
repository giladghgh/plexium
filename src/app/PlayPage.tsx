import { Suspense } from "react";
import { Link , useLocation , useNavigate , useParams } from "react-router-dom";

import { getPuzzle } from "../puzzles/registry.ts";

import Decor from "./components/Decor.tsx";





export default function PlayPage() {
	const { id } = useParams();
	const location = useLocation();
	const navigate = useNavigate();
	
	const from = (location.state as { from?:string } | null)?.from;
	const back = from ?? "/";           // opened directly: fall back to Home
	
	const puzzle = id
		? getPuzzle(id)
		: undefined
	;
	
	if (!puzzle) {
		return (
			<section>
				<h1 className="title">Hmm, that puzzle doesn't seem to exist.</h1>
				<Link to="/" className="link">← Let's go home.</Link>
			</section>
		)
	}
	
	const { Component } = puzzle
	return (
		<>
			{puzzle.flash && <Decor key={puzzle.id} flash={puzzle.flash}/>}
			
			{/* allows view transition */}
			<div className="trans-surface" style={{viewTransitionName:`puzzlecard-${puzzle.id}`}} />
			
			<section>
				<h1 className="title">
					<span className="trans-title" style={{viewTransitionName:`title-${puzzle.id}`}}>
						{puzzle.title}
					</span>
				</h1>
				<Link
					to={back}
					className="link"
					onClick={(e) => {
						if (!from) return;
						e.preventDefault();
						navigate(-1);           // a real "back", so the previous page keeps its scroll position
					}}
				>
					← {back === "/" ? "Home" : back.slice(1).replace(/-/g," ").replace(/^./,(c) => c.toUpperCase())}
				</Link>
				<Suspense fallback={<p className="tarry">Fetching...</p>}>
					<Component />
				</Suspense>
			</section>
		</>
	)
}
