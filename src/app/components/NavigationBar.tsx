import { type CSSProperties } from "react";
import { Link , NavLink } from "react-router-dom";

import { ICONS } from ":/media";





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
				<NavLink className={navClass} to="/" end viewTransition>
					<NavIcon src={ICONS["home"]} to="home" />
				</NavLink>
			</div>
			
			<div className="nav-gap"/>
			
			<div className="nav-group">
				<NavLink className={navClass} to="/latest" viewTransition>
					<NavIcon src={ICONS["latest"]} fill={ICONS["latest-fill"]} to="latest" />
				</NavLink>
				
				<NavLink className={navClass} to="/all" viewTransition>
					<NavIcon src={ICONS["all"]} fill={ICONS["all-fill"]} to="all" />
				</NavLink>
				
				<NavLink className={navClass} to="/guidance" viewTransition>
					<NavIcon src={ICONS["guidance"]} fill={ICONS["guidance-fill"]} to="guidance" />
				</NavLink>
				
				<NavLink className={navClass} to="/about" viewTransition>
					<NavIcon src={ICONS["about"]} fill={ICONS["about-fill"]} to="about" />
				</NavLink>
			</div>

			<div className="nav-gap"/>
			
			<div className="nav-group">
				<Link to="/signin" className="nav-item button nude" viewTransition>
					Sign In
				</Link>
				
				<Link to="/register" className="nav-item button" viewTransition>
					Register
				</Link>
			</div>
		</div>
	)
}