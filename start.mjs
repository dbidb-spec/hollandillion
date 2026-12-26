// Start het gebouwde spel en toont de adressen.
import { networkInterfaces } from "node:os";
const port = (process.env.PORT ??= "3000");
await import("./.output/server/index.mjs");
console.log(`\nKetelkoorts draait!\n  Op deze computer:      http://localhost:${port}`);
for (const n of Object.values(networkInterfaces()).flat())
  if (n && n.family === "IPv4" && !n.internal) console.log(`  Op dezelfde wifi:      http://${n.address}:${port}`);
console.log("\nLaat dit venster open. Stoppen: Ctrl+C\n");
