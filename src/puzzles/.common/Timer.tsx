import { useState , useEffect } from "react";

import { type TimerState , isRunning , timeLeft } from "./TimerLogic.ts";
import { displayTimer } from "./TimerLogic.ts";

import ICONplaypause from "../../media/controllers/playpause.png";      // png not svg because only I set the sizing!
import ICONplay from "../../media/controllers/play.png";
import ICONpause from "../../media/controllers/pause.png";





interface TimerInfo {
	state: TimerState
	duration: number
	onTogglePause: () => void
	onExpire: () => void
}

const ICONS:Record<TimerState["status"],string> = {
	idle: ICONplaypause,
	running: ICONpause,
	paused: ICONplay,
	stopped: ICONplaypause,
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
			<span className={remaining <= 30_000 && running ? "timer wrong" : "timer"}>
				{displayTimer(remaining)}
			</span>
			&nbsp;
			<div className="tooltipper">
				<button
					className="controller"
					onClick={onTogglePause}
					disabled={["idle","stopped"].includes(state.status)}
				>
					<img src={ICONS[state.status]}/>
				</button>
				{tooltipText && <span className="tooltip">{tooltipText}</span>}
			</div>
		</>
	)
}
