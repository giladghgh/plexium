import type { CSSProperties } from "react";
import { NavLink } from "react-router-dom";

import ICONhome from "../../media/links/home.png";
import ICONlatest from "../../media/links/latest.png";
import ICONall from "../../media/links/all.png";
import ICONguidance from "../../media/links/guidance.png";
import ICONabout from "../../media/links/about.png";





const NavigationIcon = ({ src , to="" }:{ src:string , to?:string }) => (
	<span
		className={`nav-icon ${to}`}
		style={{ "--icon": `url(${src})` } as CSSProperties}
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
					<NavigationIcon src={ICONhome} to="home" />
				</NavLink>
			</div>
			
			<div className="nav-gap"/>
			
			<div className="nav-group">
				<NavLink className={navClass} to="/latest">
					<NavigationIcon src={ICONlatest} to="latest" />
				</NavLink>
				
				<NavLink className={navClass} to="/all">
					<NavigationIcon src={ICONall} to="all" />
				</NavLink>
				
				<NavLink className={navClass} to="/guidance">
					<NavigationIcon src={ICONguidance} to="guidance" />
				</NavLink>
				
				<NavLink className={navClass} to="/about">
					<NavigationIcon src={ICONabout} to="about" />
				</NavLink>
			</div>

			<div className="nav-gap"/>
			
			<div className="nav-group">
				<button
					className="nav-item signin"
					// onClick={}
				>Sign In
				</button>
				
				<button
					className="nav-item register"
					// onClick={}
				>Register
				</button>
			</div>
		</div>
	)
}