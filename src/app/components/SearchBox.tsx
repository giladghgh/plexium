import { useState , useRef } from "react";





type Props = {
	value        : string,
	onChange     : (value:string) => void,
	placeholder? : string,
};


export default function SearchBox({ value , onChange , placeholder="Search puzzles" }:Props) {
	const [open,setOpen] = useState(false);
	
	const inputRef = useRef<HTMLInputElement>(null);
	
	function expand() {
		setOpen(true);
		inputRef.current?.focus();
	}
	
	function collapse() {
		onChange("");
		setOpen(false);
		inputRef.current?.blur();
	}
	
	return (
		<div className={open ? "search open" : "search"}>
			<button
				type="button"
				className="search-button"
				aria-label="Search"
				aria-expanded={open}
				onClick={expand}
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" aria-hidden="true">
					<circle cx="10.5" cy="10.5" r="6.5"/>
					<path d="M15.5 15.5 20 20"/>
				</svg>
			</button>
			
			<input
				ref={inputRef}
				type="text"
				className="search-input"
				placeholder={placeholder}
				aria-label={placeholder}
				tabIndex={open ? 0 : -1}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onKeyDown={(e) => { if (e.key === "Escape") collapse(); }}
				onBlur={() => { if (!value) setOpen(false); }}
			/>
			
			{value && (
				<button
					type="button"
					className="search-clear"
					aria-label="Clear search"
					hidden={!value}
					onMouseDown={(e) => e.preventDefault()}
					onClick={() => { onChange(""); inputRef.current?.focus(); }}
				>×</button>
			)}
		</div>
	);
}