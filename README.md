# Pixstock

Pixstock is a stock media browser for discovering photos, videos, and featured collections from its bundled sample library or [Pexels](https://www.pexels.com/). Search by keyword, narrow results with filters, and save favorites for your next project.

**Live site:** [pixstock-sigma.vercel.app](https://pixstock-sigma.vercel.app/)

## Features

- Browse curated photos, popular videos, and featured collections.
- Search photos and videos, with filters for orientation and size. Photo search also supports color.
- Preview videos and open media details to see creator credits and available download options.
- Save photo and video favorites and revisit recent searches in the same browser.

## Run locally

You’ll need [Node.js 20 or later](https://nodejs.org/). Pixstock has no npm dependencies.

```sh
git clone https://github.com/Mourya973/Pixstock.git
cd Pixstock
```

Start the server to browse the bundled sample library.

```sh
node server.mjs
```

To browse the full Pexels catalog, set an optional [Pexels API key](https://www.pexels.com/api/) before starting the server.

**PowerShell**

```powershell
$env:PEXELS_API_KEY = "<your Pexels API key>"
node server.mjs
```

**Bash or Zsh**

```sh
PEXELS_API_KEY="<your Pexels API key>" node server.mjs
```

Open [localhost:3000](http://localhost:3000).

## How it works

The frontend uses HTML, CSS, and JavaScript modules. A small Node.js server serves the site and the bundled catalog. When configured with a key, it forwards catalog requests to the Pexels API. The API key stays in the server environment. Favorites and recent searches are stored locally in the browser.

The server binds to `127.0.0.1:3000` by default. Set `HOST` and `PORT` for your deployment and configure `PEXELS_API_KEY` as a server-side secret.

## Deploy on Vercel

Import this repository into Vercel. The checked-in configuration builds the static site and routes Pexels requests through a Vercel Function. The bundled catalog works immediately. To enable the full Pexels catalog, add `PEXELS_API_KEY` to the project's Production environment variables. If you add or rotate the key after deployment, redeploy to apply it.

## Credits

- Stock media and search data from [Pexels](https://www.pexels.com/). See the [Pexels license](https://www.pexels.com/license/) for media usage terms.
- Original project by [codewithsadee](https://github.com/codewithsadee), as credited in the project.
