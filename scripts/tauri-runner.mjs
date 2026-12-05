import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import nextEnv from "@next/env"

const require = createRequire(import.meta.url)
const cli = path.join(path.dirname(require.resolve("@tauri-apps/cli/package.json")), "tauri.js")
const args = process.argv.slice(2)
const command = ["android", "ios"].includes(args[0]) ? args[1] : args[0]
const help = args.includes("--help") || args.includes("-h")

if (!help && (command === "build" || command === "dev")) {
  nextEnv.loadEnvConfig(process.cwd(), command === "dev")
  const api = new URL(process.env.NEXT_PUBLIC_CHAT_API_URL?.trim() || "http://localhost:8000")
  if (!["http:", "https:"].includes(api.protocol) || api.username || api.password) {
    throw new Error("NEXT_PUBLIC_CHAT_API_URL must be an HTTP or HTTPS URL without credentials.")
  }
  const { app: { security } } = JSON.parse(
    readFileSync(new URL("../src-tauri/tauri.conf.json", import.meta.url), "utf8"),
  )
  const policy = command === "dev" ? "devCsp" : "csp"
  const connect = security[policy]["connect-src"]
  if (!connect.split(/\s+/).includes(api.origin)) {
    const position = ["android", "ios"].includes(args[0]) ? 2 : 1
    const config = { app: { security: { [policy]: { "connect-src": `${connect} ${api.origin}` } } } }
    args.splice(position, 0, "--config", JSON.stringify(config))
  }
}

const child = spawn(process.execPath, [cli, ...args], { stdio: "inherit" })
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal))
}
child.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1)
})
