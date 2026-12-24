import { useState , useEffect } from "react";

import { METAS , type idPuzzle } from "../meta.ts";

import { type GameProgress } from "./api.shared.ts";
import {
	initialTimerState ,
	type TimerState ,
	isRunning , timeUsed , timeLeft , displayTime ,
	startTimer , togglePause ,
} from "./TimerLogic.ts";

import { CONTROLLERS } from ":/media";





/** One game's clock, from Timer.useClock. **/
interface Clock {
	state: TimerState           // still the game's own, kept in its progress
	duration: number            // the puzzle's time limit
	expired: boolean            // all of the time has been used
	togglePause: () => void
}

interface TimerInfo {
	clock: Clock
	onExpire: () => void
}


export default function Timer( {clock,onExpire}:TimerInfo ) {
	const { state , duration } = clock;
	
	const [_,setNow] = useState(() => Date.now())
	
	const running = isRunning(state);
	const remaining = timeLeft(state,duration);
	
	const tooltipText = {
		"idle": null,
		"running": "Pause",
		"paused": "Resume",
		"stopped": null,
	}[state.status]
	
	
	useEffect(() => {
		if (!running) return
		
		setNow(Date.now());
		
		const id = window.setInterval(() => setNow(Date.now()),250)
		
		return () => window.clearInterval(id)
	},[running])
	
	useEffect(() => {
		if (running && remaining === 0) onExpire()
	},[remaining,running])              // removed onExpire dependency, hopefully doesn't break!
	
	
	return (
		<>
			<span className={remaining <= 30_000 ? state.status === "paused" ? "timer mutest" : "timer wrong" : "timer"}>
				{displayTime(remaining)}
			</span>
			&nbsp;
			<div className="tooltipper">
				<button
					className="controller"
					onClick={clock.togglePause}
					disabled={["idle","stopped"].includes(state.status)}
				>
					<img src={CONTROLLERS["timer-"+state.status]}/>
				</button>
				{tooltipText && <span className="tooltip">{tooltipText}</span>}
			</div>
		</>
	)
}


/**
 *  Gives a game its own clock: the puzzle's time limit, and the timer state in the game's progress.
 *  The state stays in the progress, so it's still saved, sent to the Worker and restored with the rest of the game.
 *  Starts the clock once `ready` is true (e.g. after the reveal animation), unless the game is already over.
 **/
function useClock<T extends GameProgress>( puzzle:idPuzzle , progress:T , setProgress:( progress:T ) => void , ready:boolean ):Clock {
	const { duration } = METAS[puzzle];
	
	useEffect(() => {
		if (!ready || progress.timer.status !== "idle" || progress.fin) return
		setProgress({ ...progress , timer:startTimer(progress.timer) })
	},[ready,progress.fin,progress.timer.status])
	
	return {
		state: progress.timer,
		duration,
		expired: timeUsed(progress.timer) >= duration,
		togglePause: () => setProgress({ ...progress , timer:togglePause(progress.timer) }),
	}
}


/** Attached to the component, so a game that shows a Timer needs only this one import. **/
Timer.initial = initialTimerState;          // a new game's timer state
Timer.useClock = useClock;
