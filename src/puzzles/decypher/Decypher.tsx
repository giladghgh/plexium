import { useState , useMemo , useRef , useEffect } from "react";

import {
	MAX_DURATION , MAX_GUESSES ,
	encode , isCorrect ,
} from "./logic.ts";

import Countdown from "../.common/Countdown.tsx";

import Timer from "../.common/Timer.tsx";
import {
	initialTimerState ,
	startTimer , stopTimer , togglePause , timeUsed ,
} from "../.common/TimerLogic.ts";

import { type GameProgress } from "../.common/api.shared.ts";

import GameWrapper , { type GameProps } from "../.common/GameWrapper.tsx";
import useProgress from "../.common/useProgress.ts";

import Odometer from "../.common/Odometer.tsx";
import CipherWheel from "./CipherWheel.tsx";

import { CONTROLLERS } from ":/media";

import style from "./Decypher.module.css";





interface Progress extends GameProgress { log:string[] }


export default function Decypher() {
	return <GameWrapper puzzle="decypher" Game={GameDecypher} />
}


function GameDecypher({ index , datum , until , found , delay }:GameProps<"decypher">) {
	// INITIATES
	const fresh:Progress = { index , timer:initialTimerState , log:[] , fin:false , win:false };
	
	const [revealed,setRevealed] = useState(false);
	
	const [input,setInput] = useState("");
	const [saved,setSaved] = useProgress<Progress>("decypher",found,fresh);
	
	const progress:Progress = (saved.index === index)
		? saved
		: fresh
	;
	
	const guesses_remaining = MAX_GUESSES - progress.log.length;
	
	const inputRef = useRef<HTMLInputElement>(null);
	const finishedRef = useRef(false);
	
	
	// MECHANICS
	const cipherText = useMemo(() => encode(datum.plain,datum.shift),[datum]);
	
	
	// FUNCTIONS
	useEffect(() => {       // update progress (after odometer)
		if (!revealed || progress.timer.status != "idle" || progress.fin) return
		setSaved({...progress,timer:startTimer(progress.timer)})
	},[revealed,progress.fin,progress.timer.status])
	
	
	function finish( log:string[] , win:boolean ){
		if (progress.fin || finishedRef.current) return
		finishedRef.current = true;
		
		setSaved({index,timer:stopTimer(progress.timer),log,fin:true,win})
	}
	
	function submit( event:React.SyntheticEvent ) {
		event.preventDefault();
		if (progress.fin || input.trim() === "") return
		
		const log = [...progress.log , input.trim().toUpperCase()];
		const win = isCorrect(input,datum.plain);
		
		if (win || log.length >= MAX_GUESSES) {
			finish(log,win)
		} else {
			setSaved({...progress,log:log})
		}
		
		setInput("");
		if (!progress.fin) {
			inputRef.current?.focus();
		}
	}
	
	return (
		<>
			<p className="label">
				Decipher this phrase, given each letter has been shifted along the alphabet by the same amount.
			</p>
			
			<div className="board">
				<span className={style.cipherText}>
					<Odometer
						text={cipherText}
						duration={1750}
						animateOn={progress.timer.status === "idle" && !progress.fin}
						onDone={() => setRevealed(true)}
					/>
				</span>
			</div>
			
			<div className="split">
				<div className="floaters">
					<span className="fleft">
						Time remaining:
						&nbsp;
						<Timer
							state={progress.timer}
							duration={MAX_DURATION}
							onTogglePause={() => setSaved({...progress,timer:togglePause(progress.timer)})}
							onExpire={() => finish(progress.log,false)}
						/>
					</span>
					<span className="fright">
						Guesses remaining: <p className="countdown">{guesses_remaining}</p>
					</span>
				</div>
				
				<hr/>
			</div>
			
			<div className="panel">
				<CipherWheel disabled={progress.fin} />
				
				<form className={style.form} onSubmit={submit}>
					<input
						className={style.input}
						placeholder={progress.fin ? "" : "Your deciphered answer"}
						value={input}
						onChange={(e) => setInput(e.target.value)}
						ref={inputRef}
						disabled={progress.fin}
						autoFocus
					/>
					<button
						className={style.submit}
						type="submit"
						disabled={progress.fin}
					>
						<img src={progress.fin ? CONTROLLERS["submit-dimgrey"] : CONTROLLERS["submit-space"]}/>
					</button>
				</form>
				
				{progress.log.length > 0 && (
					<ul className={style.guesses}>
						{progress.log.map((g,i) => (                             // reversed so latest guess is highest
							<li key={i} className={isCorrect(g,datum.plain) ? "right" : "wrong"}>
								{g}
							</li>
						))}
					</ul>
				)}
				
				{progress.fin && (
					<div className="scorecard">
						<h2 className={progress.win ? "right" : "wrong"}>
							{progress.win
								? "Solved!"
								: timeUsed(progress.timer) != null && timeUsed(progress.timer) >= MAX_DURATION
									? "Time's up!"
									: "Not quite right!"
							}
						</h2>
						
						<p>
							The answer is: <b>{datum.plain.toUpperCase()}</b>
						</p>
						
						<Countdown until={until} delay={delay} />
					</div>
				)}
			</div>
		</>
	)
}
