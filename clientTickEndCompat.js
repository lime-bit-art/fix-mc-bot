"use strict";

/**
 * Compatibility for Minecraft 1.21.2+ and 26.x servers that expect the
 * serverbound client_tick_end packet each client tick.
 *
 * This project currently locks Mineflayer 4.35.0, which does not emit it.
 * Emit from physicsTick (after the physics tick's movement update) rather
 * than wrapping _client.write, which can become incorrect if writes buffer.
 */
module.exports = function enableClientTickEndCompat(bot, log = console.log) {
  const version = String(bot && bot.version ? bot.version : "");
  const parts = version.match(/^(\d+)\.(\d+)(?:\.(\d+))?/);

  if (!parts) {
    log(`[Protocol] Could not parse client version "${version}"; tick_end compatibility not enabled.`);
    return;
  }

  const major = Number(parts[1]);
  const minor = Number(parts[2]);
  const patch = Number(parts[3] || 0);
  const needsTickEnd =
    major > 1 ||
    (major === 1 && (minor > 21 || (minor === 21 && patch >= 2)));

  if (!needsTickEnd) {
    log(`[Protocol] ${version} predates client_tick_end; compatibility packet not needed.`);
    return;
  }

  let stopped = false;
  const onPhysicsTick = () => {
    if (stopped || !bot || !bot._client) return;
    try {
      bot._client.write("tick_end", {});
    } catch (err) {
      // Stop attempting if this protocol's packet registry does not contain it.
      stopped = true;
      bot.removeListener("physicsTick", onPhysicsTick);
      log(`[Protocol] Could not send tick_end for ${version}: ${err.message}`);
    }
  };

  bot.on("physicsTick", onPhysicsTick);
  log(`[Protocol] client_tick_end compatibility enabled for ${version}.`);
};
