import { useState , useMemo , useRef , useEffect } from "react";

import {
	MAX_DURATION , OPERATORS ,
	type Operator , type Tile , type Move ,
	toTile , toBracket , combine , nearest , reform , solve , evaluate , explain
} from "./logic.ts";

import Countdown from "../.common/Countdown.tsx";

import Timer from "../.common/Timer.tsx";
import {
	initialTimerState ,
	type TimerState ,
	startTimer , stopTimer , togglePause , timeUsed ,
} from "../.common/TimerLogic.ts";

import useLocalStorage from "../.common/storage.ts";

import useToast from "../.common/useToast.tsx";

import GameWrapper from "../.common/GameWrapper.tsx";

const icons = import.meta.glob<string>("../../media/controllers/*.png", { eager:true , import:"default" });
const ICONS = Object.fromEntries(
	Object.entries(icons).map(([path,url]) => [path.split("/").pop()!.replace(".png",""), url])
);

import style from "./Combos.module.css";





interface Progress {
	index: number
	timer: TimerState
	log: Move[]
	fin: boolean
	win: boolean
}

interface Datum {
	starters: number[]
	target: number
}

/** Wrapper enables asynchronicity, e.g. game only renders when data exists. **/
export default function Decypher() {
	return <GameWrapper path="/api/puzzle/combos" Game={GameCombos} />
}


function GameCombos({ index , datum , until , delay }:{ index:number , datum:Datum , until:number , delay:number }) {
	// INITIATES
	const [held,setHeld] = useState<number|null>(null);
	const [oprt,setOprt] = useState<Operator|null>(null);
	
	const [saved,setSaved] = useLocalStorage<Progress>("combos:progress",{index,timer:initialTimerState,log:[],fin:false,win:false})
	const progress:Progress = (saved.index === index)
		? saved
		: {index,timer:initialTimerState,log:[],fin:false,win:false}
	;
	
	const [toast,showToast] = useToast();
	
	const finishedRef = useRef(false);
	
	
	// MECHANICS
	const solution = useMemo(() => solve(datum.target,datum.starters),[datum]);
	
	const { tiles , steps } = reform(datum.starters,progress.log);
	
	const starterTiles:Tile[] = datum.starters.map(toTile);
	const starterTilesLarge = starterTiles.filter(s => s.value>10).toSorted();
	const starterTilesSmall = starterTiles.filter(s => s.value<=10).toSorted();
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
	const total = heldTile || expressions.length !== 1
		? 0
		: expressions[0].value
	;
	
	const { diff , cname , score } = evaluate(datum.target,total);
	
	
	// FUNCTIONS
	useEffect(() => {
		if (progress.timer.status != "idle" || progress.fin) return
		
		setSaved({...progress,timer:startTimer(progress.timer)})
	},[progress.fin,progress.timer.status])
	
	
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
		finish( progress.log , nearest(tiles,datum.target) === datum.target );
	}
	
	
	function finish( log:Move[] , win:boolean ){
		if (progress.fin || finishedRef.current) return
		finishedRef.current = true;
		
		setSaved({...progress,log,timer:stopTimer(progress.timer),fin:true,win})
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
			
			const move = { a:held , op:oprt , b:id };
			const result = combine(tiles , move , datum.starters.length + progress.log.length)
			setHeld(null);
			setOprt(null);
			
			// Illegal move:
			if (!result.ok) {
				const A = tiles.find((t) => t.id === held)?.value ?? 0;
				const B = tiles.find((t) => t.id === id)?.value ?? 0;
				showToast(explain(result.reason,A,B));
				return
			}
			
			const moves = [...progress.log,move];
			if (result.tiles.some((t) => (t.value === datum.target))) {
				finish(moves,true);
			} else {
				setSaved({...progress,log:moves})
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
					{datum.target}
				</span>
			</div>
			
			<div className="split">
				<div className="remainders">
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
				</div>
				
				<hr/>
				
				<div className="controllers">
					<div className="tooltipper">
						<button
							className="controller"
							onClick={undo}
							disabled={progress.fin || progress.log.length === 0}
						>
							<img src={ICONS["undo"]}/>
						</button>
						<span className="tooltip">Undo</span>
					</div>
					<div className="tooltipper">
						<button
							className="controller"
							onClick={clear}
							disabled={progress.fin || progress.log.length === 0}
						>
							<img src={ICONS["clear"]}/>
						</button>
						<span className="tooltip">Clear</span>
					</div>
					<div className="tooltipper">
						<button
							className="controller"
							onClick={submit}
							disabled={progress.fin}
						>
							<img src={ICONS["submit"]}/>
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
						{total ? total : null}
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
							Our solution is:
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