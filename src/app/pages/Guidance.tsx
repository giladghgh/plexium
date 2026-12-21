import Decor from ":/app/components/Decor.tsx";





export default function Guidance() {
	return (
		<>
			<Decor flash={[
				{ name:"magnifyingglass1" , size:10 , side:"right" , top:55 , offset:25 , angle:80 , blur:2 },
				{ name:"key2" , size:12 , side:"left" , top:65 },
				{ name:"die5" , size:10 , side:"left" , top:3 , offset:15 , angle:25 },
				{ name:"lightbulb1" , size:7 , side:"right" , top:15 , offset:15 , angle:25 },
			]} />
		</>
	)
}