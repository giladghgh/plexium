export type TimerState =
	| { status:"idle" }
	| { status:"running" ; started:number ; elapsed:number }
	| { status:"paused" ; elapsed:number }
	| { status:"stopped" ; elapsed:number }


export const initialTimerState: TimerState = {status:"idle"};



/**
 *  A running clock's `started` only means something on the machine that set it, so between
 *  the server and the browser it travels as the time used so far, and is restarted on arrival.
 **/
export function snapshot( TS:TimerState ):TimerState {
	return TS.status === "running"
		? { status:"running" , started:Date.now() , elapsed:timeUsed(TS) }
		: TS
}

/** Restarts a running clock that arrived from another machine (see snapshot) on this machine's clock. **/
export function restart( TS:TimerState ):TimerState {
	return TS.status === "running"
		? { ...TS , started:Date.now() }
		: TS
}


export function isRunning( TS:TimerState ):boolean {
	return TS.status == "running"
}


export function timeUsed( TS:TimerState ):number {
	switch (TS.status) {
		case "idle":
			return 0
		case "running":
			return TS.elapsed + (Date.now() - TS.started)
		default:
			return TS.elapsed
	}
}

export function timeLeft( TS:TimerState , duration:number ):number {
	return Math.max(0,duration-timeUsed(TS))
}


export function startTimer( TS:TimerState ):TimerState {
	switch (TS.status) {
		case "idle":
			return { status:"running" , started:Date.now() , elapsed:0 }
		default:
			return TS
	}
}

export function togglePause( TS:TimerState ):TimerState {
	switch (TS.status) {
		case "running":
			return { status:"paused" , elapsed:timeUsed(TS) }
		case "paused":
			return { status:"running" , started:Date.now() , elapsed:TS.elapsed }
		default:
			return TS
	}
}

export function stopTimer( TS:TimerState ):TimerState {
	switch (TS.status) {
		case "running":
		case "paused":
			return { status:"stopped" , elapsed:timeUsed(TS) }
		default:
			return TS
	}
}


/** Displays milliseconds in mm:ss format **/
export function displayTime( ms:number ):string {
	const total = Math.max(0,Math.ceil(ms/1000))
	
	const m = String(Math.floor((total%3600)/60)).padStart(2,"0")
	const s = String(total%60).padStart(2,"0")
	
	return `${m}:${s}`
}
