import { useState , useEffect } from "react";
import { Link , useLocation } from "react-router-dom";

import { type Frequency } from ":/puzzles/meta.ts";
import { type PuzzleDefinition } from ":/puzzles/registry.ts";
import { type GameProgressSummary } from ":/puzzles/.common/api.shared.ts";

import Countdown from ":/puzzles/.common/Countdown.tsx";
import { msToReset } from ":/puzzles/.common/CountdownLogic.ts";

import { type TimerState , timeLeft , displayTime } from ":/puzzles/.common/TimerLogic.ts";





function TimerStatus({ timer , duration }:{ timer:TimerState ; duration:number }) {
	const [,setNow] = useState(Date.now);
	const remaining = timeLeft(timer,duration);
	const ticking = timer.status === "running" && remaining > 0;
	
	useEffect(() => {
		if (!ticking) return
		const id = window.setInterval(() => setNow(Date.now()),250);       // same rate as Timer, so no second is skipped
		return () => window.clearInterval(id)
	},[ticking]);
	
	switch (timer.status) {
		case "running":
			return <p><span className={remaining <= 30_000 ? "timer wrong" : "timer"}>{displayTime(remaining)}</span> left</p>
		case "paused":
			return <p>Paused with <span className="timer">{displayTime(remaining)}</span> left</p>
		default:
			return <p><i>Pick up where you left off.</i></p>
	}
}

function FrequencySticker({ frequency }: { frequency:Frequency }) {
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
	const [,setNow] = useState(Date.now);
	
	const msLeft = progress && !progress.fin && progress.timer.status === "running"
		? timeLeft(progress.timer,puzzle.duration)
		: Infinity;
	const isTimeout = msLeft === 0;                  // timeout with no answer, right or wrong
	const fin = progress?.fin || isTimeout;
	
	useEffect(() => {
		if (isTimeout || msLeft === Infinity) return
		const id = window.setTimeout(() => setNow(Date.now()),msLeft);      // re-render the moment it runs out
		return () => window.clearTimeout(id)
	},[msLeft]);
	
	
	return (
		<div className="card-holder">
			<Link
				to={`/play/${puzzle.id}`}
				state={{from:pathname}}
				className={["puzzlecard" , progress && (fin ? "done" : "started") , progress?.win && "won"].filter(Boolean).join(" ")}
				style={{viewTransitionName:`puzzlecard-${puzzle.id}`}}
				viewTransition
			>
				<h2>
					<span className="trans-title" style={{viewTransitionName:`title-${puzzle.id}`}}>
						{puzzle.title}
					</span>
				</h2>
				{loading
					? <p className="fetching">{puzzle.brief}</p>                                    // description if
					: fin
						? <Countdown until={Date.now() + msToReset(puzzle.frequency)} delay={0} />
						: progress
							? <TimerStatus timer={progress.timer} duration={puzzle.duration} />
							: <p>{puzzle.brief}</p>
				}
				<FrequencySticker frequency={puzzle.frequency} />
			</Link>
		</div>
	);
}