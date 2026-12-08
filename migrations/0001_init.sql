-- Migration number: 0001 	 2026-12-08T18:31:16.981Z
CREATE TABLE progress (
	"player"    TEXT    NOT NULL,   -- the cookie ID
	"puzzle"    TEXT    NOT NULL,   -- "decypher", "combos", ...
	"iteration" INTEGER NOT NULL,   -- your existing index
	"state"		TEXT    NOT NULL,   -- the Progress object, as JSON
	"updated"	INTEGER NOT NULL,   -- when it was last saved (ms)
	PRIMARY KEY ("player","puzzle","iteration")
);