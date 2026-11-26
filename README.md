# MovieFlix Web

A responsive, browser-first MovieFlix experience built with React, TypeScript, and Vite. Browse popular and trending films, search TMDB, open movie details, and keep a watchlist saved in your browser.

## Get started

1. Install Node.js 20 or newer.
2. Create a TMDB API read access token in your [TMDB account settings](https://www.themoviedb.org/settings/api).
3. Copy `.env.example` to `.env` and add your token:

   ```env
   VITE_TMDB_ACCESS_TOKEN=your_tmdb_read_access_token
   ```

4. Install dependencies and start the web app:

   ```bash
   npm install
   npm run dev
   ```

To create a production build, run `npm run build`. The generated static site is written to `dist/`.

The TMDB token is used by the browser to call TMDB directly, so it is included in the client bundle. Use a token intended for public client-side use and restrict/rotate it as appropriate. Never commit `.env`.
