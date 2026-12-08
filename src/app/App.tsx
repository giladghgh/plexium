import { Link , Route , Routes } from "react-router-dom";

import Home from "./Home.tsx";
import Latest from "./Latest.tsx";
import PlayPage from "./PlayPage";

import NavigationBar from "./components/NavigationBar.tsx"

import "../styles.css";





export default function App() {
  return (
    <>
	    <div id="app">
		    <header>
			    <section className="placard">
				    <Link to="/" className="sitename">
					    PLEXIUM
				    </Link>
			    </section>
			    <section className="navigation">
				   <NavigationBar />
			    </section>
		    </header>
		    <main>
			    <Routes>
				    <Route path="/" element={<Home />} />
				    <Route path="/latest" element={<Latest />} />
				    <Route path="/play/:id" element={<PlayPage />} />
				    <Route
					    path="*"
					    element={
						    <section>
							    <h1 className="title">Hmm, I don't know that one.</h1>
							    <Link to="/" className="link">← Let's go home.</Link>
						    </section>
					    }
				    />
			    </Routes>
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
