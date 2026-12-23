import { useState , useEffect , useRef , useMemo } from "react";

import {
	MAX_DURATION , OPERATORS ,
	type Operator , type Tile , type Move ,
	toTile , toBracket , combine , nearest , reform , solve , evaluate , criticise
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
import useToast from "../.common/useToast.ts";

import Odometer from "../.common/Odometer.tsx";

import { CONTROLLERS } from ":/media";

import style from "./Combos.module.css";
import Decor from ":/app/components/Decor.tsx";





interface Progress extends GameProgress { log:Move[] }


export default function Combos() {
	return <GameWrapper puzzle="combos" Game={GameCombos} />
}


function GameCombos({ index , datum , until , found , delay }:GameProps<"combos">) {
	// INITIATES
	const fresh:Progress = { index , timer:initialTimerState , log:[] , fin:false , win:false };
	
	const [revealed,setRevealed] = useState(false);
	
	const [held,setHeld] = useState<number|null>(null);
	const [oprt,setOprt] = useState<Operator|null>(null);
	
	const [saved,setSaved] = useProgress<Progress>("combos",found,fresh);
	const progress:Progress = (saved.index === index)
		? saved
		: fresh
	;
	
	const [toast,showToast] = useToast();
	
	const finishedRef = useRef(false);
	
	
	// MECHANICS
	const solution = useMemo(() => solve(datum.target,datum.starters),[datum]);
	
	const { tiles , steps } = reform(datum.starters,progress.log);
	
	const starterTiles:Tile[] = datum.starters.map(toTile);
	const starterTilesLarge = starterTiles.filter(s => s.value>10);
	const starterTilesSmall = starterTiles.filter(s => s.value<=10);
	const bufferTiles:Tile[] = tiles.filter((t) => (t.id >= datum.starters.length));
	
	const heldTile = tiles.find((t) => held===t.id);

	const expressions = tiles.filter((t) => t.id>=datum.starters.length);
	const formula = heldTile
		? [oprt
			? toBracket(heldTile,"left",oprt)
			: heldTile.expr , oprt ?? ""
		].filter(Boolean).join(" ")
		: expressions.map((t) => t.expr).join("  |  ")
	;
	const subtotal = heldTile
		? (oprt || heldTile.id < datum.starters.length ? 0 : heldTile.value)   // a number you made, waiting for an operator
		: (expressions.length === 1 ? expressions[0].value : 0)
	;
	const scored = progress.fin
		? (expressions.length ? nearest(expressions,datum.target) : 0)  // closest number the player made (null: made none)
		: subtotal                                                      // during play: the live "=" box
	;
	
	const { diff , cname , score } = evaluate(datum.target,scored);
	
	
	// FUNCTIONS
	useEffect(() => {       // update progress (after odometer)
		if (!revealed || progress.timer.status != "idle" || progress.fin) return
		setSaved({...progress,timer:startTimer(progress.timer)})
	},[revealed,progress.fin,progress.timer.status])
	
	
	function undo() {
		setHeld(null);
		setOprt(null);
		setSaved({...progress,log:progress.log.slice(0,-1)});
	}
	
	function clear() {
		setHeld(null);
		setOprt(null);
		setSaved({...progress,log:[]});
	}
	
	function submit() {
		setHeld(null);
		setOprt(null);
		finish( progress.log );
	}
	
	
	function finish( log:Move[] ){
		if (progress.fin || finishedRef.current) return
		finishedRef.current = true;
		
		const final = reform(datum.starters,log).tiles.filter((t) => t.id >= datum.starters.length);    // numbers made, after the last move
		setSaved({...progress,log,timer:stopTimer(progress.timer),fin:true,win:final.some((t) => t.value === datum.target)})
	}
	
	
	function select( event:React.SyntheticEvent ) {
		event.preventDefault();
		
		const target = event.target as HTMLInputElement;
		const value = target.value as Operator;
		const id = Number(target.id);
		
		if (OPERATORS.includes(value)) {
			// select operator
			setOprt(oprt == value
				? null
				: !progress.fin && held !== null
					? value
					: null
			)
		} else {
			// select number
			if (progress.fin) return
			
			// no operator yet: become operator or deselect tile
			if (held === null || oprt === null) {
				setHeld(held === id
					? null
					: id
				)
				return
			}
			
			const nid = datum.starters.length + progress.log.length;      // the id the result will get
			const move = { a:held , op:oprt , b:id };
			const result = combine(tiles,move,nid)
			setHeld(null);
			setOprt(null);
			
			// Illegal move:
			if (!result.ok) {
				const A = tiles.find((t) => t.id === held)?.value ?? 0;
				const B = tiles.find((t) => t.id === id)?.value ?? 0;
				showToast(criticise(result.reason,A,B));
				return
			}
			
			const moves = [...progress.log,move];
			if (result.tiles.some((t) => (t.value === datum.target))) {
				finish(moves);
			} else {
				setSaved({...progress,log:moves})
				setHeld(nid);      // the result starts selected, so you can carry on from it
			}
		}
	}
	
	
	return (
		<>
			<p className="label">
				Combine the starter numbers using basic arithmetic operators to arrive at the target number.
			</p>
			
			<div className="board">
				<span className={style.numTarget}>
					<Odometer
						text={datum.target.toString()}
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
							onExpire={() => finish(progress.log)}
						/>
					</span>
				</div>
				
				<hr/>
				
				<div className="controllers">
					<div className="tooltipper">
						<button
							className="controller"
							onClick={undo}
							disabled={progress.fin || progress.log.length === 0}
						>
							<img src={CONTROLLERS["undo"]}/>
						</button>
						<span className="tooltip">Undo</span>
					</div>
					<div className="tooltipper">
						<button
							className="controller"
							onClick={clear}
							disabled={progress.fin || progress.log.length === 0}
						>
							<img src={CONTROLLERS["clear"]}/>
						</button>
						<span className="tooltip">Clear</span>
					</div>
					<div className="tooltipper">
						<button
							className="controller"
							onClick={submit}
							disabled={progress.fin || progress.log.length === 0}
						>
							<img src={CONTROLLERS["submit"]}/>
						</button>
						<span className="tooltip">Submit</span>
					</div>
				</div>
			</div>
			
			<div className="panel">
				<form className={style.form}>
					<fieldset className={style.fieldsetLarge}>
						{starterTilesLarge.map((tile) => (
							<button
								key={`tile-${tile.id}`}
								className={held === tile.id
									? `${style.numTile} ${style.selected}`
									: style.numTile
								}
								id={tile.id.toString()}
								value={tile.value}
								onClick={(e) => select(e)}
								disabled={progress.fin || !tiles.some((t) => (tile.id === t.id))}
							>{tile.value}
							</button>
						))}
						{[...Array(5-starterTilesLarge.length).keys()].map((_,i) => (
							<div
								key={i}
								className={`${style.numTile} ${style.null}`}
							/>
						))}
					</fieldset>
					<fieldset className={style.fieldsetSmall}>
						{starterTilesSmall.map((tile) => (
							<button
								key={`tile-${tile.id}`}
								className={held === tile.id
									? `${style.numTile} ${style.selected}`
									: style.numTile
								}
								id={tile.id.toString()}
								value={tile.value}
								onClick={(e) => select(e)}
								disabled={progress.fin || !tiles.some((t) => (tile.id === t.id))}
							>{tile.value}
							</button>
						))}
						{[...Array(5-starterTilesSmall.length).keys()].map((_,i) => (
							<div
								key={i}
								className={`${style.numTile} ${style.null}`}
							/>
						))}
					</fieldset>
					<fieldset className={style.fieldsetBuffers}>
						{bufferTiles.map((tile) => (
							<button
								key={`tile-${tile.id}`}
								className={held === tile.id
									? `${style.numTile} ${style.buff} ${style.selected}`
									: `${style.numTile} ${style.buff}`
								}
								id={tile.id.toString()}
								value={tile.value}
								onClick={(e) => select(e)}
								disabled={progress.fin || !tiles.some((t) => (tile.id === t.id))}
							>{tile.value}
							</button>
						))}
						{[...Array(3-bufferTiles.length).keys()].map((_,i) => (
							<div
								key={i}
								className={`${style.numTile} ${style.buff} ${style.null}`}
							/>
						))}
					</fieldset>
					<fieldset className={style.fieldsetOperators}>
						{OPERATORS.map((o) => (
							<button
								key={o}
								className={oprt === o
									? `${style.numTile} ${style.selected}`
									: style.numTile
								}
								value={o}
								onClick={(e) => select(e)}
								disabled={progress.fin}
							>{o}
							</button>
						))}
					</fieldset>
				</form>
				
				<div className={style.output}>
					<div className={progress.fin
						? `${style.formula} ${style.dead}`
						: style.formula
					}
					>
						{formula}
					</div>
					<label className={style.equality}>
						=
					</label>
					<div className={!progress.fin
							? style.total
							: score === 10
								? `${style.total} ${style.right}`
								: score > 0
									? `${style.total} ${style.kinda}`
									: `${style.total} ${style.wrong}`
						}
					>
						{progress.fin ? scored : (subtotal || null)}
					</div>
				</div>
				
				<ul className={style.steps}>
					{steps.map((s,i) => (
						<li key={i}>
							{s.text} = {s.value}
						</li>
					))}
				</ul>
				
				{toast && (
					<div key={toast.id} className="toast">
						{toast.text}
					</div>
				)}
				
				{progress.fin && (
					<div className="scorecard">
						<h2 className={cname}>
							{progress.win
								? "Solved!"
								: timeUsed(progress.timer) != null && timeUsed(progress.timer) >= MAX_DURATION
									? "Time's up!"
									: score === 7
										? "Almost got it!"
										: score === 5
											? "So close!"
											: "Not even close!"
							}
						</h2>
						
						<p>
							You were {progress.win ? " spot on. " : ` ${diff} off. `}
							My solution is:
						</p>
						<ul className={style.steps}>
							{solution?.steps.map((step,i) => (
								<li key={i}>
									{step}
								</li>
							))}
						</ul>
						<p><b>{solution?.expr} = {datum.target}</b></p>
						
						<Countdown until={until} delay={delay} />
					</div>
				)}
			</div>
		</>
	)
}