import { useState , useEffect , useMemo } from "react";





const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";


// which "wheel" a character rolls on; anything else (spaces, punctuation) stays still
function wheelFor(ch:string) {
	if (UPPER.includes(ch))  return UPPER;
	if (LOWER.includes(ch))  return LOWER;
	if (DIGITS.includes(ch)) return DIGITS;
	return null;
}


type Props = {
	text      : string,
	
	// Milliseconds until the last character settles.
	duration? : number,
	
	// Milliseconds per step.
	tick?     : number,
	
	// Steps the first character rolls before settling.
	spins?    : number,
	
	// false shows the final text straight away.
	animateOn?  : boolean,
	
	// Called once the last character has settled.
	onDone?   : () => void,
};


export default function Odometer({ text , duration=1250 , tick=40 , spins=8 , animateOn=true , onDone }:Props) {
	const reduce = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches , []);
	
	
	// each rolling character steps forward through its wheel and lands on its real value;
	// later characters roll for longer, so they settle left to right
	const { wheels , total } = useMemo(() => {
		const chars = [...text];
		const total = Math.max(spins , Math.round(duration / tick));
		const last = Math.max(1 , chars.length - 1);
		
		const wheels = chars.map((ch,i) => {
			const set = wheelFor(ch);
			if (!set) return null;
			
			const steps = spins + Math.round((total - spins) * i / last);
			const start = ((set.indexOf(ch) - steps) % set.length + set.length) % set.length;
			return { set , start , steps };
		});
		
		return { wheels , total };
	},[text,duration,tick,spins]);
	
	
	const [frame,setFrame] = useState(reduce || !animateOn ? total : 0);
	
	useEffect(() => {
		if (frame >= total) {
			onDone?.();
			return;
		}
		
		const id = setTimeout(() => setFrame((f) => f+1) , tick);
		return () => clearTimeout(id);
	},[frame,total,tick]);
	
	const display = [...text].map((ch,i) => {
		const w = wheels[i];
		return w ? w.set[(w.start + Math.min(frame,w.steps)) % w.set.length] : ch;
	}).join("");
	
	return <>{display}</>;
}
