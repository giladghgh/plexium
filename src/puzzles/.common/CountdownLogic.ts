import { type Frequency } from "../meta.ts";





/** Milliseconds until then [zulu midnight] */
export function msToReset( frequency:Frequency ):number {
	const now = new Date();
	
	let then = NaN;
	switch (frequency) {
		case "monthly":
			then = Date.UTC(                // [next 2nd day of month zulu midnight]
				now.getUTCFullYear(),
				now.getUTCDate() < 2
					? now.getUTCMonth()
					: now.getUTCMonth() + 1,
				2
			)
			break;
		case "weekly":
			then = Date.UTC(                       // [next monday zulu midnight]
				now.getUTCFullYear(),
				now.getUTCMonth(),
				now.getUTCDate() + ((8 - now.getUTCDay()) % 7 || 7)
			)
			break;
		case "daily":
		default:
			then = Date.UTC(                // [next zulu midnight]
				now.getUTCFullYear(),
				now.getUTCMonth(),
				now.getUTCDate() + 1
			)
			break;
	}
	
	return then - now.getTime()
}

/** Displays milliseconds in hh:mm:ss format **/
export function displayCountdown( ms:number ):string {
	const total = Math.max(0,Math.floor(ms/1000))
	
	if (total > 86_400) {
		const d = String(Math.floor(total/86_400));
		const h = String(Math.floor((total%86_400)/3_600)).padStart(2,"0");
		const m = String(Math.floor((total%3_600)/60)).padStart(2,"0");
		const s = String(total%60).padStart(2,"0");
		
		return ` ${d}d ${h}:${m}:${s}`
	} else {
		const h = String(Math.floor(total/3_600)).padStart(2,"0");
		const m = String(Math.floor((total%3_600)/60)).padStart(2,"0");
		const s = String(total%60).padStart(2,"0");
		
		return ` ${h}:${m}:${s}`
	}
}
