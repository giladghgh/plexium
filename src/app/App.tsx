import { Link , Outlet , ScrollRestoration } from "react-router-dom";

import NavigationBar from "./components/NavigationBar.tsx";





export default function App() {
	return (
		<>
			{/* remembers pages' scroll positions and new pages render at the top */}
			<ScrollRestoration />
			
			<div id="app">
				<header>
					<section className="placard">
						<Link to="/" className="sitename">
							PLEXIUM
						</Link>
					</section>
				</header>
				<section className="navigation">
					<NavigationBar />
				</section>
				<main>
					<Outlet />
				</main>
			</div>
			{/* footer outside #app to remain just out of view on page load */}
			<footer>
				<p>New puzzles every <s>day</s> so often.</p>
				<p>Website created by Gilad.</p>
			</footer>
		</>
	)
}