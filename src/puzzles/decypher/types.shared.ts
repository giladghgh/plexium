import { type PuzzleAPI } from "../.common/api.shared.ts";





/** Decypher's part of the API: the phrase never leaves the Worker until the game is over. **/
export interface DecypherAPI extends PuzzleAPI {
	view: {
		cipher:    string     // the phrase, encrypted
		hint:      string
		guesses:   number     // how many guesses a game allows
		solution?: string     // only once the game is over
	}
	log:  string[]          // the guesses made so far, in capitals
	play: { guess:string }
}
