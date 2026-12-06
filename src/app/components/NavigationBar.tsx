import type { CSSProperties } from "react";
import { NavLink } from "react-router-dom";

import ICONhome from "../../media/links/home.png";
import ICONlatest from "../../media/links/latest.png";
import ICONlatestFill from "../../media/links/latest-fill.png";
import ICONall from "../../media/links/all.png";
import ICONallFill from "../../media/links/all-fill.png";
import ICONguidance from "../../media/links/guidance.png";
import ICONguidanceFill from "../../media/links/guidance-fill.png";
import ICONabout from "../../media/links/about.png";
import ICONaboutFill from "../../media/links/about-fill.png";





const NavigationIcon = ({ src , fill , to="" }:{ src:string , fill?:string , to?:string }) => (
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
					<NavigationIcon src={ICONhome} to="home" />
				</NavLink>
			</div>
			
			<div className="nav-gap"/>
			
			<div className="nav-group">
				<NavLink className={navClass} to="/latest">
					<NavigationIcon src={ICONlatest} fill={ICONlatestFill} to="latest" />
				</NavLink>
				
				<NavLink className={navClass} to="/all">
					<NavigationIcon src={ICONall} fill={ICONallFill} to="all" />
				</NavLink>
				
				<NavLink className={navClass} to="/guidance">
					<NavigationIcon src={ICONguidance} fill={ICONguidanceFill} to="guidance" />
				</NavLink>
				
				<NavLink className={navClass} to="/about">
					<NavigationIcon src={ICONabout} fill={ICONaboutFill} to="about" />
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