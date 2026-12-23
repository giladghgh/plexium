import { useEffect , useRef , type CSSProperties } from "react";

import { FLASH } from ":/media";





const SHARP_REM = 15;       // rem at which no blur is applied
const BLUR_RATE = 0.4;      // px of blur per rem less than SHARP_REM

// floating physics: each flash is a body pushed by a slowly changing current and slowed by drag,
// free to roam the whole window; near the edges a soft cushion turns it back, and the edge itself is a hard wall
const CURRENT = 0.25;       // strength of the current (px/s²); bigger = faster roaming
const LIFT    = 1.4;        // vertical currents are this much stronger, like rising and sinking wax
const TORQUE  = 0.5;        // strength of the turning current (deg/s²)
const SWAY    = 25;         // seconds a current lasts before it has mostly changed direction
const DRAG    = 0.15;       // fraction of speed lost per second; smaller = more glide
const CUSHION = 40;         // px from the edge where the push-back starts
const WALL    = 4;          // push-back per px into the cushion (per s²); bigger = firmer, quicker turn
const BOUNCE  = 0.4;        // speed kept when a flash does reach the edge itself and rebounds
const EDGE    = 0.35;       // fraction of a flash allowed past the window edge (0 = always fully on screen)
const TILT    = 0;          // pull back towards the flash's set angle (per s²), so it sways rather than spins


// one vector of movement: position, velocity, and force
type Axis = { p:number , v:number , f:number };

type Flash = {
	name     : string,
	size     : number,
	side     : "left" | "right",
	top      : number,
	offset?  : number,
	angle?   : number,
	opacity? : number,
	blur?    : number,
};


// random number from a bell curve around 0 (mostly between -2 and 2)
function gauss() {
	return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

// pull: any extra acceleration on top of the current, here the cushion or the tilt
function stepAxis(a:Axis , strength:number , pull:number , mass:number , dt:number) {
	a.f += -a.f / SWAY * dt + strength * Math.sqrt(2 * dt / SWAY) * gauss();    // current drifts randomly
	a.v += (a.f / mass + pull - DRAG * a.v) * dt;                               // force = mass × acceleration
	a.p += a.v * dt;
}

// how hard the cushion pushes on a position near the edges at min and max (zero further in)
function cushion(p:number , min:number , max:number) {
	const lo = min + CUSHION , hi = max - CUSHION;
	if (lo > hi) return ((lo + hi) / 2 - p) * WALL;             // flash nearly as big as the window: hold it central
	return p < lo ? (lo - p) * WALL
		: p > hi ? (hi - p) * WALL
			: 0;
}

// at the edge itself, anything still heading out rebounds
function wall(a:Axis , min:number , max:number) {
	if ((a.p < min && a.v < 0) || (a.p > max && a.v > 0)) a.v = -a.v * BOUNCE;
}


export default function Decor({ flash }:{ flash:Flash[] }) {
	const box = useRef<HTMLDivElement>(null);
	const imgs = useRef<(HTMLImageElement | null)[]>([]);
	const latest = useRef(flash);
	latest.current = flash;
	
	useEffect(() => {
		const pausable = CSS.supports("selector(:active-view-transition)");
		const bodies = latest.current.map(() => ({
			x: { p:0 , v:0 , f:gauss() * CURRENT },             // starts mid-current, so it's already moving
			y: { p:0 , v:0 , f:gauss() * CURRENT * LIFT },
			r: { p:0 , v:0 , f:gauss() * TORQUE },
		}));
		
		let last = performance.now();
		let frame = requestAnimationFrame(function step(now) {
			const dt = Math.min(Math.max(0 , (now - last) / 1000) , 0.05);    // seconds; never negative (the first frame's time can be slightly earlier), capped so a background tab doesn't cause a leap
			last = now;
			
			// skip while a page transition runs, so it has the processor to itself
			if (!(pausable && document.documentElement.matches(":active-view-transition"))) {
				const W = box.current?.clientWidth ?? 0;
				const H = box.current?.clientHeight ?? 0;
				
				bodies.forEach((b,i) => {
					const img = imgs.current[i];
					if (!img) return;
					
					const mass = Math.min(1.6 , Math.max(0.6 , (latest.current[i]?.size ?? 10) / 10));   // bigger = heavier = moves less
					
					// the walls, as limits on how far the flash can move from where it was placed
					const { offsetLeft:left , offsetTop:top , offsetWidth:w , offsetHeight:h } = img;
					const minX = -left - w * EDGE , maxX = W - left - w * (1 - EDGE);
					const minY = -top  - h * EDGE , maxY = H - top  - h * (1 - EDGE);
					
					stepAxis(b.x , CURRENT        , cushion(b.x.p , minX , maxX) , mass , dt);
					stepAxis(b.y , CURRENT * LIFT , cushion(b.y.p , minY , maxY) , mass , dt);
					stepAxis(b.r , TORQUE         , -TILT * b.r.p                , mass , dt);
					wall(b.x , minX , maxX);
					wall(b.y , minY , maxY);
					
					img.style.transform = `translate(${b.x.p}px, ${b.y.p}px) rotate(${b.r.p}deg)`;
				});
			}
			
			frame = requestAnimationFrame(step);
		});
		
		return () => cancelAnimationFrame(frame);
	},[flash.length]);
	
	return (
		<div className="decor" ref={box}>
			{flash.map(({ name , size , side , top , offset=3 , angle=0 , opacity=0.08 , blur },i) => (
				<img
					key={i}
					ref={(el) => { imgs.current[i] = el; }}
					className="flash"
					src={FLASH[name]}
					alt=""
					decoding="async"
					style={{
						top: top + "%",
						width: size + "rem",
						[side]: offset + "%",
						rotate: angle + "deg",
						opacity: opacity,
						filter: blur
							? `blur(${blur ?? Math.max(0,(SHARP_REM-size)*BLUR_RATE)}px)`
							: undefined             // undefined to avoid blur(0px), which is more expensive
						,
					} as CSSProperties}
				/>
			))}
		</div>
	);
}