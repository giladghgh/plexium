import { useState , useEffect , useRef , useCallback , type CSSProperties } from "react";

import { CONTROLLERS } from ":/media";

import style from "./Decypher.module.css";





/** Two looping alphabets, stacked. Slide either one (drag, scroll, or arrow keys) to line it up with the other, or lock them to slide both. **/
export default function CipherWheel({ disabled }:{ disabled:boolean }) {
	const [{ shifts , locked },setWheel] = useState({ shifts:[0,0] , locked:false });       // shifts: letters each strip has slid to the right
	
	/** Slides one strip to a new shift, taking the other along with it if they're locked **/
	const slide = useCallback((strip:number , to:(shift:number) => number) => {
		setWheel(({ shifts , locked }) => ({
			shifts: shifts.map((shift,i) => (locked || i === strip)
				? shift + to(shifts[strip]) - shifts[strip]
				: shift
			),
			locked,
		}));
	},[]);
	
	return (
		<div className={locked ? `${style.wheel} ${style.locked}` : style.wheel} inert={disabled}>
			<div className={style.strips}>
				{shifts.map((shift,i) => (
					<Strip key={i} index={i} shift={shift} slide={slide} />
				))}
			</div>
			
			<div className="tooltipper">
				<button
					type="button"
					className={locked ? `controller ${style.lock}` : "controller"}
					onMouseDown={(e) => e.preventDefault()}         // keeps the cursor in the answer box
					onClick={() => setWheel({ shifts , locked:!locked })}
					disabled={disabled}
				>
					<img src={CONTROLLERS[locked ? "locked" : "unlocked"]}/>
				</button>
				<span className="tooltip">{locked ? "Unlock" : "Lock"}</span>
			</div>
		</div>
	)
}


type StripProps = {
	index : number,
	shift : number,         // never wrapped to 0–25, so the strip always glides the short way
	slide : (strip:number , to:(shift:number) => number) => void,
};


function Strip({ index , shift , slide }:StripProps) {
	const [grip,setGrip] = useState<number|null>(null);         // the point on the alphabet being held (null: not dragging)
	
	const stripRef = useRef<HTMLDivElement>(null);
	
	
	/** Distance on screen → number of letters. Measured, since body's zoom shrinks the letters but not the pointer's coordinates. **/
	function toLetters( px:number ):number {
		return px / stripRef.current!.querySelector("span")!.getBoundingClientRect().width
	}
	
	
	useEffect(() => {       // React's own onWheel can't stop the page from scrolling too
		const strip = stripRef.current!;
		let travel = 0;                                         // letters scrolled but not yet stepped
		let idle:number;
		
		function scroll( event:WheelEvent ) {
			if (event.ctrlKey) return                           // browser zoom
			event.preventDefault();
			
			const px = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
			travel += Math.max(-1,Math.min(1,toLetters(px)));   // one notch of a mouse wheel = one letter; trackpads add up to one
			
			const letters = Math.trunc(travel);
			if (letters !== 0) slide(index,(s) => s - letters);
			travel -= letters;
			
			window.clearTimeout(idle);
			idle = window.setTimeout(() => { travel = 0; },150);        // each new scroll starts afresh
		}
		
		strip.addEventListener("wheel",scroll,{ passive:false });
		return () => {
			strip.removeEventListener("wheel",scroll);
			window.clearTimeout(idle);
		}
	},[index,slide]);
	
	
	return (
		<div
			className={grip === null ? style.strip : `${style.strip} ${style.gripped}`}
			style={{"--shift":shift} as CSSProperties}
			ref={stripRef}
			
			onMouseDown={(e) => e.preventDefault()}             // keeps the cursor in the answer box
			onPointerDown={(e) => {
				if (e.button !== 0) return
				e.currentTarget.setPointerCapture(e.pointerId);     // keeps hold if the pointer leaves the strip
				setGrip(toLetters(e.clientX) - shift);
			}}
			onPointerMove={(e) => { if (grip !== null) slide(index,() => Math.round(toLetters(e.clientX) - grip)); }}
			onLostPointerCapture={() => setGrip(null)}
			onKeyDown={(e) => {
				if (e.key === "ArrowLeft")  slide(index,(s) => s-1);
				if (e.key === "ArrowRight") slide(index,(s) => s+1);
			}}
		>
			<div className={style.stripWindow}>
				<div className={style.alphabet}>
					{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".repeat(3)].map((letter,i) => (
						<span key={i}>{letter}</span>
					))}
				</div>
			</div>
		</div>
	)
}