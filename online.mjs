// Start het spel en maakt het met een Cloudflare-tunnel tijdelijk bereikbaar via internet.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { bin, install } from "cloudflared";

await import("./start.mjs");
if (!existsSync(bin)) {
  console.log("Tunnelprogramma downloaden (eenmalig)...");
  await install(bin);
}
console.log("Internetadres aanvragen...");
const tunnel = spawn(bin, ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${process.env.PORT}`]);
let adres = "";
let log = "";
const lees = (d) => {
  log = (log + d).slice(-4000);
  const m = !adres && log.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/);
  if (!m) return;
  adres = m[0];
  console.log(`\n==============================================\n  Stuur dit adres naar je vrienden:\n  ${adres}\n==============================================`);
  console.log("Open het zelf ook. Het kan een halve minuut duren voordat het werkt.");
  console.log("Iedereen met dit adres kan meedoen. Stoppen: Ctrl+C\n");
};
tunnel.stdout.on("data", lees);
tunnel.stderr.on("data", lees);
tunnel.on("error", (e) => stop(`De tunnel kon niet starten: ${e.message}`));
tunnel.on("exit", () => stop(`De tunnel is gestopt.\n${adres ? "" : log}`));
function stop(melding) {
  console.error(melding);
  process.exit(1);
}
process.on("exit", () => tunnel.kill());
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => process.exit(0));
