import { METAS } from "../meta.ts";




export const MAX_DURATION = METAS.combos.duration;          // 5 minutes

export type Operator = "+" | "-" | "×" | "÷";
export const OPERATORS = ["+","-","×","÷"] as Operator[];

export interface Tile { id:number ; value:number ; expr:string ; prec:number };
export interface Move { a:number ; op:Operator ; b:number };
export interface Step { text:string ; value:number };
export interface Solution { value:number ; expr:string ; steps:string[] };

export type Illegal = "idempotent" | "negative" | "zero" | "fraction" | "missing";

export type Applied = { ok:true ; value:number } | { ok:false ; reason:Illegal };
export type Combined =
	| { ok:true ; tiles:Tile[] ; step:Step }
	| { ok:false ; reason:Illegal }


/* Help with order of precedence for display */
const PREC:Record<Operator,number> = {"+":1,"-":1,"×":2,"÷":2};
const ATOM = 3;


export function toTile( value:number , id:number ):Tile {
	return { id , value , expr:String(value) , prec:ATOM }
}

/* Determine bracketing for an expression when adding an operator to the left/right of it */
export function toBracket( tile:Pick<Tile,"expr"|"prec"> , side:"left"|"right" , op:Operator ):string {
	const p = PREC[op];
	return (
		tile.prec < p || (                              // new operator binds more loosely
			tile.prec === p && side === "right" && (    // new operator binds equally but isn't associative
				op === "-" || op === "÷"
			)
		)
	)
		? `(${tile.expr})`
		: tile.expr
}

function apply( a:number , op:Operator , b:number ):Applied {
	switch (op) {
		case "+":
			return { ok:true , value:a+b }
		case "-":
			if (a === b) return { ok:false , reason:"zero" }
			if (a < b)   return { ok:false , reason:"negative" }
			return { ok:true , value:a-b }
		case "×":
			return { ok:true , value:a*b }
		case "÷":
			return a % b === 0
				? { ok:true , value:a/b }
				: { ok:false , reason:"fraction" }
	}
}

export function combine( tiles:Tile[] , move:Move , nid:number ):Combined {
	const A = tiles.find((t) => t.id === move.a);
	const B = tiles.find((t) => t.id === move.b);
	if (!A || !B) return { ok:false , reason:"missing" }
	if (A.id === B.id) return { ok:false , reason:"idempotent" }
	
	const applied = apply(A.value,move.op,B.value);
	if (!applied.ok) return applied
	
	return {
		ok: true,
		tiles: [...tiles.filter((t) => (t !== A && t !== B)) , {
			id: nid,
			value: applied.value,
			expr: `${toBracket(A,"left",move.op)} ${move.op} ${toBracket(B,"right",move.op)}`,
			prec: PREC[move.op],
		}],
		step: { text:`${A.value} ${move.op} ${B.value}` , value:applied.value },
	}
}

export function nearest( tiles:Tile[] , target:number ):number {
	return tiles.reduce(
		(best,tile) => Math.abs(tile.value - target) < Math.abs(best - target)
			? tile.value
			: best
		,
		tiles[0].value
	)
}

export function reform( starters:number[] , moves:Move[] ) {
	let tiles:Tile[] = starters.map(toTile);
	
	const steps:Step[] = [];
	moves.forEach((m,k) => {
		const result = combine(tiles,m,starters.length + k);
		if (result.ok) {
			tiles = result.tiles;
			steps.push(result.step);
		}
	})
	
	return {tiles,steps}
}

/** One way to make a value: either a starter, or two smaller ways joined by an operator. **/
interface Made { value:number ; prec:number ; parts?:{ hi:Made ; op:Operator ; lo:Made } }

/** Number of starters in a group (the group is a bitmask: bit i set = starter i is in it). **/
function sizeOf( group:number ):number {
	let n = 0;
	for ( ; group ; group &= group-1 ) n++;
	return n
}

/** Writes out a way of making a value: its expression, and its steps in an order they can be played. **/
function describe( m:Made ):{ expr:string ; steps:string[] } {
	if (!m.parts) return { expr:String(m.value) , steps:[] }
	
	const { hi , op , lo } = m.parts;
	const H = describe(hi);
	const L = describe(lo);
	return {
		expr: `${toBracket({ expr:H.expr , prec:hi.prec },"left",op)} ${op} ${toBracket({ expr:L.expr , prec:lo.prec },"right",op)}`,
		steps: [ ...H.steps , ...L.steps , `${hi.value} ${op} ${lo.value} = ${m.value}` ],
	}
}

/**
 *  Finds the shortest way to reach the target, or the closest value if it can't be reached.
 *
 *  Works out every value each group of starters can make, smallest groups first.
 *  A group's values come from splitting it into two smaller groups and joining one value from each,
 *  so every step in an answer uses a starter or an earlier step's result: no spare steps.
 *  Using k starters always takes k-1 steps, so the first group to reach the target gives the fewest steps.
 **/
export function solve( target:number , starters:number[] ):Solution {
	const full = (1 << starters.length) - 1;
	const made:Map<number,Made>[] = Array.from({ length:full+1 } , () => new Map());     // made[group]: value → one way to make it
	
	const groups = Array.from({ length:full } , (_,i) => i+1)
		.sort((a,b) => sizeOf(a) - sizeOf(b));
	
	let best:Made|null = null;
	
	for (const group of groups) {
		const here = made[group];
		
		if (sizeOf(group) === 1) {
			const value = starters[Math.log2(group)];
			here.set(value,{ value , prec:ATOM });
		} else {
			// every way to split the group into two smaller groups A and B (each split once)
			for ( let A = (group-1) & group ; A > 0 ; A = (A-1) & group ) {
				const B = group ^ A;
				if (A < B) continue
				
				for (const a of made[A].values()) {
					for (const b of made[B].values()) {
						const [hi,lo] = a.value >= b.value ? [a,b] : [b,a];
						for (const op of OPERATORS) {
							const applied = apply(hi.value,op,lo.value);
							if (!applied.ok || here.has(applied.value)) continue
							
							here.set(applied.value,{ value:applied.value , prec:PREC[op] , parts:{ hi , op , lo } });
						}
					}
				}
			}
		}
		
		// groups come smallest first, so a tie on closeness keeps the shorter answer
		for (const m of here.values()) {
			if (!best || Math.abs(m.value - target) < Math.abs(best.value - target)) best = m;
		}
		if (best!.value === target) break
	}
	
	return { value:best!.value , ...describe(best!) }
}

export function evaluate( target:number , total:number ) {
	const diff = Math.abs(target - total);
	
	let score = 0;
	let cname = "wrong";
	if (diff === 0) {
		score = 10;
		cname = "right";
	} else if (diff <= 5) {
		score = 7;
		cname = "kinda";
	} else if (diff <= 10) {
		score = 5;
		cname = "kinda";
	}
	
	return { diff , cname , score }
}


export function criticise( reason:Illegal , a:number , b:number ):string {
	switch (reason) {
		case "idempotent":  return "Pick two different numbers."
		case "negative":    return `${a} - ${b} is negative.`
		case "zero":        return `${a} - ${b} is zero.`
		case "fraction":    return `${a} ÷ ${b} is not a whole number.`
		case "missing":     return ""
	}
}