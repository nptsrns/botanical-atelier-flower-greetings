# Optional AI server

Keep this folder outside GitHub Pages. The public index.html works without it.

1. Deploy this directory on a Node.js 22 or newer host with HTTPS and a request timeout above 240 seconds. Start with `node server.mjs`.
2. Set OPENAI_API_KEY and ACCESS_CODE as private environment secrets. Use a random code of at least 32 characters, separate from the API key. Set SITE_ORIGIN to https://nptsrns.github.io or your own exact site origin without path or trailing slash.
3. In the public index.html change only the empty AI_SERVER string to the deployed HTTPS origin without a trailing slash. Upload the updated HTML to GitHub Pages.
4. Click Connect AI and enter ACCESS_CODE. Keep it private. Anyone with that code can spend API credits. Never enter your OpenAI key in the website. Each bouquet change after a 3-second pause starts paid generation. Uncheck automatic generation for manual control. Card and date changes stay local.

This is for private access. Before offering generation to public visitors, add individual authentication, spending limits and rate limiting.
