# AFK-BOT compatibility patch

## Fix included

This project was locked to Mineflayer 4.35.0. On Minecraft 26.3 servers, the
server can disconnect a Mineflayer bot after its second position packet with
"Invalid move player packet received". The server resets its per-tick movement
counter when it receives `client_tick_end`.

This patch adds `clientTickEndCompat.js` and hooks it into the successful spawn
handler. For client protocol versions 1.21.2 and newer, it sends `tick_end`
from Mineflayer's `physicsTick` event. It deliberately does not monkey-patch
`bot._client.write` to append a packet after arbitrary writes, since that can
mis-order packets when a transport buffers them.

## Apply

1. Extract this ZIP.
2. Replace the files in your existing GitHub repository with the extracted
   project files (keep the folder contents, not an extra nested folder).
3. Commit and push the changes.
4. Let your hosting provider rebuild/restart the Node process.
5. Check the bot log for:
   `[Protocol] client_tick_end compatibility enabled for 26.1.`

The bot's detected protocol may show 26.1 even if the server itself is 26.3;
that is expected when the protocol library only has 26.1 client data available.

## Important

This patch addresses the specific movement-packet kick. It cannot guarantee
that the server's plugins, account mode, or hosting provider will allow the
bot to remain connected. It has not been tested against your live Aternos
server from this environment.
