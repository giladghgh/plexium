import { type Frequency } from "../src/puzzles/types.ts";
import { msToReset } from "../src/puzzles/.common/CountdownLogic.ts";
import {
	iterantDay , iterantWeek , iterantMonth ,
	today , pick ,
} from "../src/puzzles/.common/iteration.ts";

import { decypher } from "../src/puzzles/decypher/index.ts";
import dataDecypher from "../src/puzzles/decypher/data.json";

import { combos } from "../src/puzzles/combos/index.ts";
import dataCombos from "../src/puzzles/combos/data.json";





interface datumDecypher { plain:string ; shift:number ; hint:string }
const listDecypher = dataDecypher as datumDecypher[];

interface datumCombos { starters:number[] ; target:number }
const listCombos = dataCombos as datumCombos[];


function indexOf( frequency:Frequency ):number {
	const date = today();
	switch (frequency) {
		case "daily":   return iterantDay(date)
		case "weekly":  return iterantWeek(date)
		case "monthly": return iterantMonth(date)
	}
}

function clock( frequency:Frequency ) {
	const now = Date.now();
	return { now , until:now + msToReset(frequency) , index:indexOf(frequency) }
}


function reply( body:unknown , status=200 ):Response {
	return Response.json(
		body,
		{ status , headers:{"Cache-Control":"no-store"} }       // never serve yesterday's puzzle
	)
}


function fetchPuzzle( request:Request , puzzle:string , actions:string ):Response {
	switch (request.method) {                       // GET, or POST if uploading
		case "GET": {
			switch (puzzle) {                       // e.g. [puzzle A]
				case "decypher": {
					switch (actions) {              // e.g. [action category],[action]
						default: {                  // if no action, just fetch the puzzle
							const c = clock(decypher.frequency);
							return reply(
								{ ...c , datum:pick(listDecypher,c.index) }
							)
						}
					}
				}
				
				case "combos": {
					switch (actions) {
						default: {
							const c = clock(combos.frequency);
							return reply(
								{ ...c , datum:pick(listCombos,c.index) }
							)
						}
					}
				}
			}
			break;
		}
		
		case "POST": {                              // template for posterity
			switch (puzzle) {
				case "decypher": {
					switch (actions) {
						default: {
							break;
						}
					}
					break;
				}
			}
			break;
		}
	}
	
	return new Response("API endpoint unsuccessful at puzzle",{status:404})
}

export default {
	async fetch( request:Request ):Promise<Response> {
		const url = new URL(request.url);           // e.g. /api/puzzle/decypher/[actions]
		const [ _ , api , limb , puzzle , actions ] = url.pathname.split("/");
		
		if (!api) return new Response("How did you even get here?",{status:400})
		
		switch (limb) {
			case "puzzle":
				return fetchPuzzle(request,puzzle,actions);
			default:
				break;
		}
		
		return new Response("API endpoint unsuccessful in general",{status:404})   // fallback
	},
}

