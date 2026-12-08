import { type CSSProperties } from "react";
import {Link, NavLink} from "react-router-dom";

const icons = import.meta.glob<string>("../../media/links/*.png", { eager:true , import:"default" });
const ICONS = Object.fromEntries(
	Object.entries(icons).map(([path,url]) => [path.split("/").pop()!.replace(".png",""), url])
);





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
					<NavIcon src={ICONS["home"]} to="home" />
				</NavLink>
			</div>
			
			<div className="nav-gap"/>
			
			<div className="nav-group">
				<NavLink className={navClass} to="/latest">
					<NavIcon src={ICONS["latest"]} fill={ICONS["latest-fill"]} to="latest" />
				</NavLink>
				
				<NavLink className={navClass} to="/all">
					<NavIcon src={ICONS["all"]} fill={ICONS["all-fill"]} to="all" />
				</NavLink>
				
				<NavLink className={navClass} to="/guidance">
					<NavIcon src={ICONS["guidance"]} fill={ICONS["guidance-fill"]} to="guidance" />
				</NavLink>
				
				<NavLink className={navClass} to="/about">
					<NavIcon src={ICONS["about"]} fill={ICONS["about-fill"]} to="about" />
				</NavLink>
			</div>

			<div className="nav-gap"/>
			
			<div className="nav-group">
				<Link to="/signin" className="nav-item button bare">
					Sign In
				</Link>
				
				<Link to="/register" className="nav-item button">
					Register
				</Link>
			</div>
		</div>
	)
}