const LAUNCH_DATE = "2026-11-16";
const MS_PER_DAY = 86_400_000;


/** Today's date in UTC **/
export function today():string {
	const now = new Date();
	return now.toISOString().slice(0,10)
}


/** Convert date to serial days **/
function serialDays( date:string ):number {
	const [y,m,d] = date.split("-").map(Number);
	return Math.floor(Date.UTC(y,m-1,d) / MS_PER_DAY)
}

/** Number of (full) days between two dates */
function daysBetween( dateA:string , dateB:string ):number {
	return serialDays(dateB) - serialDays(dateA);
}

/** Convert date to serial months **/
function serialMonths( date:string ):number {
	const [y,m,d] = date.split("-").map(Number);
	return y*12 + (m-1) - (d < 2 ? 1 : 0)
}

/** Number of (full) months between two dates */
function monthsBetween( dateA:string , dateB:string ):number {
	return serialMonths(dateB) - serialMonths(dateA);
}


/** Numbers of (full) days since launch **/
export function iterantDay( date:string ):number {
	return Math.max(0,daysBetween(LAUNCH_DATE,date))
}

/** Numbers of (full) weeks since launch **/
export function iterantWeek( date:string ):number {
	return Math.floor(iterantDay(date) / 7)
}

/** Numbers of (full) months since launch **/
export function iterantMonth( date:string ):number {
	return Math.max(0,monthsBetween(LAUNCH_DATE,date))
}


/** Picks from list, cycling if index is out of range */
export function pick<T>(list:T[] , i:number):T {
	return list[((i % list.length) + list.length) % list.length]    // accounts for negative i
}
