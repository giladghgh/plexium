import { useState , useRef } from "react";

import Countdown from "../.common/Countdown.tsx";
import Timer from "../.common/Timer.tsx";

import { type GameProgress } from "../.common/api.shared.ts";
import { type DecypherAPI } from "./types.shared.ts";

import GameWrapper , { type GameProps } from "../.common/GameWrapper.tsx";
import Odometer from "../.common/Odometer.tsx";
import useProgress from "../.common/useProgress.ts";

import CipherWheel from "./CipherWheel.tsx";

import { CONTROLLERS } from ":/media";
import style from "./Decypher.module.css";





interface Progress extends GameProgress { log:DecypherAPI["log"] }


export default function Decypher() {
	return <GameWrapper puzzle="decypher" Game={GameDecypher} />
}


function GameDecypher({ index , view:shown , until , found , delay }:GameProps<DecypherAPI["view"]>) {
	// INITIATES
	const fresh:Progress = { index , timer:Timer.initial , log:[] , fin:false , win:false };
	
	const [revealed,setRevealed] = useState(false);
	const [sending,setSending] = useState(false);          // a guess is with the Worker, waiting to be judged
	
	const [input,setInput] = useState("");
	const [saved,setSaved,judge,view] = useProgress<Progress,DecypherAPI>("decypher",found,fresh,shown);
	
	const progress:Progress = (saved.index === index)
		? saved
		: fresh
	;
	
	const guesses_remaining = view.guesses - progress.log.length;
	
	const clock = Timer.useClock("decypher",progress,setSaved,revealed);        // starts once the phrase has been revealed
	
	const inputRef = useRef<HTMLInputElement>(null);
	
	
	// FUNCTIONS
	
	
	function submit( event:React.SyntheticEvent ) {
		event.preventDefault();
		if (progress.fin || sending || input.trim() === "") return
		
		setSending(true);
		judge({ guess:input })
			.then(() => setInput(""))                       // a guess that didn't get through stays in the box, to send again
			.catch(() => {})
			.finally(() => {
				setSending(false);
				inputRef.current?.focus();
			});
	}
	
	return (
		<>
			<p className="label">
				Decipher this phrase, given each letter has been shifted along the alphabet by the same amount.
			</p>
			
			<div className="board">
				<span className={style.cipherText}>
					<Odometer
						text={view.cipher}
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
							clock={clock}
							onExpire={() => judge({ timeout:true }).catch(() => {})}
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
						disabled={progress.fin || sending}
					>
						<img src={progress.fin ? CONTROLLERS["submit-dimgrey"] : CONTROLLERS["submit-space"]}/>
					</button>
				</form>
				
				{progress.log.length > 0 && (
					<ul className={style.guesses}>
						{progress.log.map((g,i) => (                             // reversed so latest guess is highest
							<li key={i} className={progress.win && i === progress.log.length-1 ? "right" : "wrong"}>
								{/* a right guess ends the game, so only the last guess can be right */}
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
								: clock.expired
									? "Time's up!"
									: "Not quite right!"
							}
						</h2>
						
						<p>
							The answer is: <b>{view.solution?.toUpperCase()}</b>
						</p>
						
						<Countdown until={until} delay={delay} />
					</div>
				)}
			</div>
		</>
	)
}
