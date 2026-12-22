import { type CSSProperties } from "react";
import { Link , NavLink } from "react-router-dom";

import { LINKS } from ":/media";





const NavIcon = ({ src , fill , to="" }:{ src:string , fill?:string , to?:string }) => (
	<span
		className={`nav-icon ${to}`}
		style={{
			"--icon": `url(${src})`,
			"--icon-fill": `url(${fill ?? src})`,
		} as CSSProperties}
	/>
);

const navClass = (state:{ isActive:boolean }) => (
	state.isActive ? "nav-item selected" : "nav-item"
);

export default function NavigationBar() {
	return (
		<div className="nav-bar">
			<div className="nav-group">
				<NavLink className={navClass} to="/" end>
					<NavIcon src={LINKS["home"]} to="home" />
				</NavLink>
			</div>
			
			<div className="nav-gap"/>
			
			<div className="nav-group">
				<NavLink className={navClass} to="/latest">
					<NavIcon src={LINKS["latest"]} fill={LINKS["latest-fill"]} to="latest" />
				</NavLink>
				
				<NavLink className={navClass} to="/all">
					<NavIcon src={LINKS["all"]} fill={LINKS["all-fill"]} to="all" />
				</NavLink>
				
				<NavLink className={navClass} to="/guidance">
					<NavIcon src={LINKS["guidance"]} fill={LINKS["guidance-fill"]} to="guidance" />
				</NavLink>
				
				<NavLink className={navClass} to="/about">
					<NavIcon src={LINKS["about"]} fill={LINKS["about-fill"]} to="about" />
				</NavLink>
			</div>

			<div className="nav-gap"/>
			
			<div className="nav-group">
				<Link to="/signin" className="nav-item button nude">
					Sign In
				</Link>
				
				<Link to="/register" className="nav-item button">
					Register
				</Link>
			</div>
		</div>
	)
}
