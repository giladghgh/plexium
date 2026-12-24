import { useState , useRef , useMemo } from "react";

import Countdown from "../.common/Countdown.tsx";
import Timer from "../.common/Timer.tsx";

import { type GameProgress , type Play } from "../.common/api.shared.ts";
import type { CombosAPI , Operator } from "./types.shared.ts";

import GameWrapper , { type GameProps } from "../.common/GameWrapper.tsx";
import Odometer from "../.common/Odometer.tsx";
import useProgress from "../.common/useProgress.ts";
import useToast from "../.common/useToast.ts";

import {
	OPERATORS ,
	type Tile ,
	toTile , toBracket , combine , nearest , reform , solve , evaluate , criticise
} from "./logic.ts";

import { CONTROLLERS } from ":/media";
import style from "./Combos.module.css";





interface Progress extends GameProgress { log:CombosAPI["log"] }


export default function Combos() {
	return <GameWrapper puzzle="combos" Game={GameCombos} />
}


function GameCombos({ index , view , until , found , delay }:GameProps<CombosAPI["view"]>) {
	// INITIATES
	const fresh:Progress = { index , timer:Timer.initial , log:[] , fin:false , win:false };
	
	const [revealed,setRevealed] = useState(false);
	
	const [held,setHeld] = useState<number|null>(null);
	const [oprt,setOprt] = useState<Operator|null>(null);
	
	const [saved,setSaved,judge] = useProgress<Progress,CombosAPI>("combos",found,fresh,view);
	const progress:Progress = (saved.index === index)
		? saved
		: fresh
	;
	
	const clock = Timer.useClock("combos",progress,setSaved,revealed);          // starts once the target has been revealed
	
	const [toast,showToast] = useToast();
	
	const finishedRef = useRef(false);
	
	
	// MECHANICS
	const solution = useMemo(() => progress.fin ? solve(view.target,view.starters) : null,[progress.fin,view]);    // worked out here, once the game is over: the numbers aren't secret
	
	const { tiles , steps } = reform(view.starters,progress.log);
	
	const starterTiles:Tile[] = view.starters.map(toTile);
	const starterTilesLarge = starterTiles.filter(s => s.value>10);
	const starterTilesSmall = starterTiles.filter(s => s.value<=10);
	const bufferTiles:Tile[] = tiles.filter((t) => (t.id >= view.starters.length));
	
	const heldTile = tiles.find((t) => held===t.id);
	
	const expressions = tiles.filter((t) => t.id>=view.starters.length);
	const formula = heldTile
		? [oprt
			? toBracket(heldTile,"left",oprt)
			: heldTile.expr , oprt ?? ""
		].filter(Boolean).join(" ")
		: expressions.map((t) => t.expr).join("  |  ")
	;
	const subtotal = heldTile
		? (oprt || heldTile.id < view.starters.length ? 0 : heldTile.value)   // a number you made, waiting for an operator
		: (expressions.length === 1 ? expressions[0].value : 0)
	;
	const scored = progress.fin
		? (expressions.length ? nearest(expressions,view.target) : 0)  // closest number the player made (null: made none)
		: subtotal                                                      // during play: the live "=" box
	;
	
	const { diff , cname , score } = evaluate(view.target,scored);
	
	
	// FUNCTIONS
	
	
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
		finish({ moves:progress.log });
	}
	
	
	/** Hands the game to the Worker to judge: these moves, or word that the clock ran out. **/
	function finish( move:Play<CombosAPI> ){
		if (progress.fin || finishedRef.current) return
		finishedRef.current = true;
		
		judge(move).catch(() => { finishedRef.current = false; });       // didn't get through: let the player submit again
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
			
			const nid = view.starters.length + progress.log.length;      // the id the result will get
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
			if (result.tiles.some((t) => (t.value === view.target))) {
				setSaved({...progress,log:moves});      // shows the move straight away, while the Worker judges it
				finish({ moves });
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
						text={view.target.toString()}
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
							onExpire={() => finish({ timeout:true })}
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
								: clock.expired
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
						<p><b>{solution?.expr} = {view.target}</b></p>
						
						<Countdown until={until} delay={delay} />
					</div>
				)}
			</div>
		</>
	)
}