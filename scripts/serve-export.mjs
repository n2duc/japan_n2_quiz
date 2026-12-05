import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import { createServer } from "node:http"
import path from "node:path"
import { parseArgs } from "node:util"

const { values } = parseArgs({
  options: {
    hostname: { type: "string", default: "127.0.0.1" },
    port: { type: "string", default: process.env.PORT || "3000" },
  },
})
const root = path.resolve("out")
const mime = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
}

if (!(await stat(path.join(root, "index.html")).catch(() => null))?.isFile()) {
  console.error("Static export missing. Run pnpm build before pnpm start.")
  process.exit(1)
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end()
    return
  }
  let file
  let status = 200
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname
    )
    file = path.resolve(root, `.${pathname}`)
    if (file !== root && !file.startsWith(root + path.sep))
      throw new Error("Invalid file path")
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html")
    if (!(await stat(file)).isFile()) throw new Error("Not a file")
  } catch {
    status = 404
    file = path.join(root, "404.html")
  }
  response.writeHead(status, {
    "Content-Type": mime[path.extname(file)] ?? "application/octet-stream",
  })
  if (request.method === "HEAD") response.end()
  else
    createReadStream(file)
      .on("error", () => response.destroy())
      .pipe(response)
}).listen(Number(values.port), values.hostname, () => {
  console.log(
    `Serving the static export at http://${values.hostname}:${values.port}/`
  )
})
