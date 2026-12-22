import { useState , useEffect } from "react";

import { type TimerState , isRunning , displayTimer , timeLeft } from "./TimerLogic.ts";

import { CONTROLLERS } from ":/media";





interface TimerInfo {
	state: TimerState
	duration: number
	onTogglePause: () => void
	onExpire: () => void
}


export default function Timer( {state,duration,onTogglePause,onExpire}:TimerInfo ) {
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
				{displayTimer(remaining)}
			</span>
			&nbsp;
			<div className="tooltipper">
				<button
					className="controller"
					onClick={onTogglePause}
					disabled={["idle","stopped"].includes(state.status)}
				>
					<img src={CONTROLLERS["timer-"+state.status]}/>
				</button>
				{tooltipText && <span className="tooltip">{tooltipText}</span>}
			</div>
		</>
	)
}
