// import { useState , useEffect , useRef , useMemo } from "react";
//
// import Countdown from "../.common/Countdown.tsx";
//
// import Timer from "../.common/Timer.tsx";
// import {
// 	initialTimerState ,
// 	type TimerState ,
// 	startTimer , stopTimer , togglePause , timeUsed ,
// } from "../.common/TimerLogic.ts";
//
// import { type GameProgress } from "../.common/api.shared.ts";
//
// import GameWrapper , { type GameProps } from "../.common/GameWrapper.tsx";
//
// import useProgress from "../.common/useProgress.ts";
// import useToast from "../.common/useToast.tsx";
//
// import { ICONS } from ":/media";
//
// import style from "./Verbatim.module.css";
//
//
//
//
//
// interface Progress extends GameProgress { log:string[] };
//
//
// export default function Verbatim() {
// 	return <GameWrapper puzzle="verbatim" Game={GameVerbatim} />
// }
//
//
// function GameVerbatim({ index , datum , until , found , delay }:GameProps<"verbatim">) {
// 	// INITIATES
// 	const fresh:Progress = { index , timer:initialTimerState , log:[] , fin:false , win:false };
//
// 	// const [input,setInput] = useState("");
// 	const [saved,setSaved] = useProgress<Progress>("verbatim",found,fresh);
//
// 	const progress:Progress = (saved.index === index)
// 		? saved
// 		: fresh
// 	;
//
// 	const inputRef = useRef<HTMLInputElement>(null);
// 	const finishedRef = useRef(false);
//
//
// 	// MECHANICS
//
//
// 	// FUNCTIONS
// 	useEffect(() => {
// 		if (progress.timer.status != "idle" || progress.fin) return
// 		setSaved({...progress,timer:startTimer(progress.timer)})
// 	},[progress.fin,progress.timer.status])
//
//
// 	return (
// 		<>
// 		</>
// 	)
// }

export default function Verbatim() {
	return (
		<>
		</>
	)
}
