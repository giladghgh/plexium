import { type CSSProperties } from "react";

import { FLASH } from ":/media";





const SHARP_REM = 15;       // rem at which no blur is applied
const BLUR_RATE = 0.4;      // px of blur per rem less than SHARP_REM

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


export default function Decor({ flash }:{ flash:Flash[] }) {
	return (
		<div className="decor">
			{flash.map(({ name , size , side , top , offset=3 , angle=0 , opacity=0.08 , blur=undefined },i) => {
				const calcBlur = blur ?? Math.max(0 , (SHARP_REM - size) * BLUR_RATE);
				
				return (
					<img
						key={i}
						className="flash"
						src={FLASH[name]}
						decoding="async"
						style={{
							top: top + "%",
							width: size + "rem",
							[side]: offset + "%",
							rotate: angle + "deg",
							opacity: opacity,
							filter: calcBlur
								? `blur(${calcBlur}px)`
								: undefined
							,
						} as CSSProperties}
					/>
				)
			})}
		</div>
	);
}