import { type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter , RouterProvider , Link , type RouteObject } from "react-router-dom";

import App from "./app/App.tsx";
import PlayPage from "./app/pages/PlayPage.tsx";

import Decor from "./app/components/Decor.tsx";

import "./styles.css";





// every file in app/pages becomes a route named after it: Latest.tsx → /latest, Home.tsx → /
const pages = import.meta.glob<{ default:ComponentType }>("./app/pages/*.tsx");

const pageRoutes:RouteObject[] = Object.entries(pages).map(([file,load]) => {
	const name = file.split("/").pop()!.replace(".tsx","").replace(/([a-z])([A-Z])/g,"$1-$2").toLowerCase();
	const lazy = async () => ({ Component: (await load()).default });
	
	return name === "home"
		? { index:true , lazy }
		: { path:name , lazy };
});

const router = createBrowserRouter([
	{
		path: "/",
		element: <App />,
		children: [
			...pageRoutes,
			{ path: "play/:id" , element: <PlayPage /> },
			// playing older games should use /replay/:id
			{
				path: "*",
				element: (
					<>
						<Decor flash={[
							{ name:"questionmark2" , size:10 , side:"left" , top:55 , offset:5 },
							{ name:"questionmark2" , size:8 , side:"right" , top:15 , offset:1 , angle:35 },
							{ name:"questionmark1" , size:4 , side:"right" , top:80 , offset:15 , angle:-655 },
							{ name:"questionmark2" , size:3 , side:"left" , top:8 , offset:11 , angle:-10 },
							{ name:"questionmark1" , size:3 , side:"left" , top:40 , offset:40 , angle:-35 },
						]} />
						
						<section>
							<h1 className="title">Hmm, I don't know that one.</h1>
							<Link to="/" className="link">← Let's go home.</Link>
						</section>
					</>
				),
			},
		],
	},
]);


createRoot(document.getElementById('root')!).render(
	<RouterProvider router={router} />
)
