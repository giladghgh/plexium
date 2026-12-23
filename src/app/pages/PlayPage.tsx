import { Suspense } from "react";
import { Link , useLocation , useNavigate , useParams } from "react-router-dom";

import { getPuzzle } from "../../puzzles/registry.ts";





export default function PlayPage() {
	const { id } = useParams();
	const location = useLocation();
	const navigate = useNavigate();
	
	const from = (location.state as { from?:string } | null)?.from;
	const back = from ?? "/latest";                                    // opened directly: fall back to Latest
	
	const puzzle = id
		? getPuzzle(id)
		: undefined
	;
	
	if (!puzzle) {
		return (
			<>
				{/*<Decor flash={[*/}
				{/*	{ name:"questionmark2" , size:10 , side:"left" , top:55 , offset:5 },*/}
				{/*	{ name:"questionmark2" , size:8 , side:"right" , top:15 , offset:1 , angle:35 },*/}
				{/*	{ name:"questionmark1" , size:4 , side:"right" , top:80 , offset:15 , angle:-655 },*/}
				{/*	{ name:"questionmark2" , size:3 , side:"left" , top:8 , offset:11 , angle:-10 },*/}
				{/*	{ name:"questionmark1" , size:3 , side:"left" , top:40 , offset:40 , angle:-35 },*/}
				{/*]} />*/}
				
				<section>
					<h1 className="title">Hmm, that puzzle doesn't seem to exist.</h1>
					<Link to="/" className="link">← Let's go home.</Link>
				</section>
			</>
		)
	}
	
	const { Component } = puzzle
	return (
		<>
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
