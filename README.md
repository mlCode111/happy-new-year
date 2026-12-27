# We Are Here

Run `node server.mjs` with Node 22 or later. Visit port 3000. To test two participants, open two tabs before sending a wish. The server accepts PORT and SKY_FILE overrides. The sibling game directory, if present, serves Dear Midnight under /dear-midnight/.

One shared sky stores the latest 512 wishes in lights.json. Each wish includes a normalized position, charge level, random event ID, server timestamp, and an optional drawing of up to 144 points. Other participants can see the drawings. Use one server process with writable local storage. The prototype is for private previews. Public hosting would need traffic controls, moderation and a storage plan.

Tap to launch a wish. Hold to charge, or use Space with the canvas focused. Trace a shape and lift to send it. After the first wish, choose Draw to combine strokes, try a Surprise pattern, Clear the drawing, or Launch it.

Earlier wishes return as faint stars. Each screen counts new wishes made here and on other connected screens since opening. As the sky brightens, more people walk out to watch. At twelve new wishes, the show begins and continues on its own, repeating drawings from the current session. The finale itself sends no new wishes to the server.

Beginning returns to the dark sky. Together restores the show. Save exports a still PNG. Sound is opt-in. With system reduced motion enabled, the finale holds the bursts open in a still composition.

## Discoveries

Tap the fox once for a jump and a second time to chase a star and find the rose. Tap each of the three glowing windows to see a different story. The dancer sets a field of dots in motion, the couple meet in a golden mosaic, and a child reaches through a flower toward the stars. Revisit the same one for a cat. Pat its head, back or tail or choose Pat the cat to hear a meow and purr. Cat sounds start only with a pat and have a mute control in the corner. Muting the sky also mutes the cat. Tap outside the cat, choose Back to the sky, or press Escape to return.

Choose a color in Draw. Tap the same color again for a random palette. Colors apply to subsequent wishes on this screen. When a wish reaches the server within three seconds of an unmatched wish from a different open page, the two stars spiral together. Refreshing creates a new temporary screen ID. There is no account or identity check. Screen IDs are used in server memory for matching and are excluded from the saved log and responses.

Keepsake makes a 1080 × 1920 PNG of the latest 512 shared wishes. At the first request after January 1 at 00:00 UTC, the server freezes the previous year's remaining wishes before accepting new ones. It keeps the most recent nonempty New Year edition next to the live log in a file with the .midnight suffix. Select Midnight edition to revisit it. Save continues to capture the current game screen. Live and archived records can include color indexes and matching wish IDs.
