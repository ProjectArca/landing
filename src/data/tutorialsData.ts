import type { WikiArticle } from './wikiTypes'

const REPO_ROOT = 'https://github.com/ProjectArca/arca'

export const TUTORIAL_WIKI_ARTICLES: WikiArticle[] = [
  {
    slug: 'tutorials/hello-zero-c',
    title: '1. First Native App (Zero C/Zig)',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'Beginner',
    summary:
      'Scaffold, check, format, lint, and compile a native binary straight from Arca using the self-contained Cranelift + arca-ld toolchain.',
    paragraphs: [
      'In Arca v0.2.0, `arca build` compiles directly to native machine code via Cranelift + `arca-ld` (`lld`) without invoking Clang, GCC, Zig, or Xcode. On macOS Apple Silicon, the output Mach-O binary is automatically ad-hoc signed by Arca’s pure-Rust signer.',
      'For compute-heavy integer loops where you want LLVM auto-vectorization and loop unrolling, pass `--backend=c -O3` to switch seamlessly to the C99 backend.',
    ],
    install: {
      label: 'Step-by-Step Terminal Session',
      snippet: `# 1. Scaffold a new project
arca init hello-arca
cd hello-arca

# 2. Validate types, formatting & AST lint rules
arca check --json src/main.arca
arca fmt --check .
arca lint --deny-warnings .

# 3. Run immediately or compile a self-contained binary (zero C/Zig)
arca run src/main.arca
arca build src/main.arca -o dist/hello
./dist/hello

# 4. Optional: maximum LLVM loop speed via C99 backend
arca build src/main.arca --backend=c -O3 -o dist/hello-c-opt`,
      prereqs: 'arca v0.2.0 CLI installed (no C/Zig required for steps 1–3)',
      note: 'Benchmark on Apple Silicon: fib(38) builds in 320 ms (33.7 KB) via Cranelift vs 1,663 ms (56.3 KB) via zig cc -O3.',
    },
    apiGroups: [
      {
        title: 'Backend Trade-Offs (Live Apple Silicon Measurements)',
        rows: [
          { symbol: 'Cranelift (default)', signature: 'arca build app.arca', description: 'Zero C/Zig. fib(38): 320 ms build, 33.7 KB binary, 310 ms run. 100M loop: 118 ms build, 107 ms run.' },
          { symbol: 'C99 (-O3)', signature: 'arca build --backend=c -O3', description: 'Requires zig cc or clang. fib(38): 1,663 ms build, 56.3 KB binary, 200 ms run. 100M loop: 31 ms run.' },
        ],
      },
    ],
    exampleTitle: 'src/main.arca — Checked Errors, Recursion & Template Literals',
    exampleCode: `fn fib(n: i64) -> i64 {
    if n <= 1 { return n }
    return fib(n - 1) + fib(n - 2)
}

fn check_input(n: i64) -> i64 ! string {
    if n < 0 { return fail("n must be >= 0") }
    n
}

fn main() -> i32 ! string {
    let n = check_input(10)?
    let ans = fib(n)
    println(\`fib(\${n}) = \${ans}\`)
    0
}`,
    verifyCmd: 'arca check src/main.arca && arca build src/main.arca -o dist/hello && ./dist/hello',
    docsUrl: `${REPO_ROOT}/blob/main/README.md#getting-started`,
  },
  {
    slug: 'tutorials/cross-platform',
    title: '2. Cross-Platform Builds & Go-Style CGO',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'Toolchain',
    summary:
      'Cross-compile static Linux musl ELF64 binaries directly from macOS, inspect prebuilt sysroots, and opt into C interop with --cgo.',
    paragraphs: [
      'Arca isolates prebuilt runtime & OS adapter archives (`libarca_rt.a`, `libarca_native.a`, `libarca_raster.a`, `libarca_jsc.a`) under `~/.arca/sysroot/<triple>/lib/`. With `arca-ld` installed, you can cross-compile from macOS to static Linux x86_64 or aarch64 ELF64 even with `PATH=""`.',
      'When you explicitly need to compile inline C or local headers, Arca offers Go-style CGO (`import "C"` + `// #cgo` directives). CGO is disabled by default (`ARCA_CGO=0`) to guarantee pure, hermetic builds unless you opt in with `--cgo` and `needs { Ffi }`.',
    ],
    install: {
      label: 'Inspect Sysroots & Cross-Compile Static Linux Binaries',
      snippet: `# 1. Inspect installed linker and ready sysroots
arca toolchain status
arca toolchain targets

# 2. Cross-compile from macOS to static Linux ELF64 (zero C/Zig!)
arca build src/main.arca --target=x86_64-unknown-linux-musl -o dist/app-linux-x64
arca build src/main.arca --target=aarch64-unknown-linux-musl -o dist/app-linux-arm64

# 3. Verify output formats
file dist/app-linux-x64 dist/app-linux-arm64

# 4. Opt into Go-style CGO when compiling custom C
arca build src/ffi_app.arca --cgo -o dist/ffi_app`,
      prereqs: 'arca-ld installed via `arca toolchain setup` and target sysroot available in ~/.arca/sysroot/',
      note: 'Windows PE cross-compile sysroot (x86_64-pc-windows-gnu) is on the roadmap; Windows arca-cli itself builds in GitHub Actions.',
    },
    apiGroups: [
      {
        title: 'Supported Flags & Targets',
        rows: [
          { symbol: '--target=<triple>', signature: 'aarch64-apple-darwin | x86_64-unknown-linux-musl | aarch64-unknown-linux-musl', description: 'Selects target CPU, ABI, and prebuilt sysroot archive set.' },
          { symbol: '--os / --arch', signature: 'ARCA_OS=linux ARCA_ARCH=amd64', description: 'Go-style shorthand environment variables or CLI flags.' },
          { symbol: '--cgo / ARCA_CGO=1', signature: 'import "C" + // #cgo LDFLAGS:', description: 'Enables C preamble compilation gated behind compile-time `needs { Ffi }`.' },
        ],
      },
    ],
    exampleTitle: 'Go-Style CGO Example (Requires --cgo & needs { Ffi })',
    exampleCode: `// #cgo CFLAGS: -O2
// int arca_double(int x) { return x * 2; }
import "C"

fn main() -> i32 needs { Ffi } {
    let out = C.arca_double(21)
    println(\`cgo_result=\${out}\`)
    0
}`,
    verifyCmd: 'arca toolchain status && arca build src/main.arca --target=x86_64-unknown-linux-musl -o dist/app',
    docsUrl: `${REPO_ROOT}/blob/main/CHANGELOG.md#020---2026-12-27`,
  },
  {
    slug: 'tutorials/arcax-ui',
    title: '3. ArcaX (.arcax) UI, Tailwind & Store',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'Desktop UI',
    summary:
      'Build native Metal-accelerated desktop UIs using React-style .arcax components, AOT Tailwind CSS, Hooks, Context, and Zustand-style stores.',
    paragraphs: [
      'ArcaX (`.arcax`) brings familiar React ergonomics directly into a compiled native language. Static `className="..."` strings are compiled ahead-of-time into typed `TwStyle` structs (`crates/arca-hir/src/tw_compile.rs`) with zero runtime CSS parsing overhead.',
      'The pure sans-I/O `pkg/react` runtime (`caps = []`) provides retained Fibers, keyed reconciliation, Hooks (`useState`, `useReducer`, `useRef`, `useEffect`, `useMemo`, `useCallback`, `useId`), `<Ctx.Provider>`, and Zustand-style stores (`createStore`, `useStore`, `useSelector`). `pkg/native` mounts the tree onto Apple Metal with 0.0% idle CPU.',
    ],
    install: {
      label: 'Format, Lint & Build an ArcaX App',
      snippet: `# 1. Check JSX formatting (idempotent)
arca fmt --check src/

# 2. Enforce Hooks, Tailwind, keys & no raw draw_* calls
arca lint --deny-warnings src/

# 3. Verify sans-I/O capability boundary
arca pkg audit

# 4. Build native desktop binary
arca build src/main.arcax -o dist/my-desktop-app`,
      prereqs: 'pkg/react, pkg/ui (sans-I/O, caps = []), and pkg/native (Metal adapter on macOS)',
    },
    apiGroups: [
      {
        title: 'AST Linter Rules for .arcax',
        rows: [
          { symbol: 'ARCA-HOOK-001', signature: 'Rules of Hooks', description: 'Rejects conditional or loop-nested Hook calls inside components.' },
          { symbol: 'ARCA-JSX-001', signature: 'Missing key prop', description: 'Flags dynamic list elements without a stable key attribute.' },
          { symbol: 'ARCA-TW-001', signature: 'Unknown Tailwind class', description: 'Catches typos in static className strings at lint time.' },
          { symbol: 'ARCA-UI-001', signature: 'No imperative draw calls', description: 'Bans raw push_quad / draw_text inside declarative .arcax views.' },
        ],
      },
    ],
    exampleTitle: 'CounterCard.arcax — Zustand Store, Hook & AOT Tailwind',
    exampleCode: `import { createStore, useStore } from "react"
import { Col, Row, Text, Button } from "ui"

struct CounterState { count: i64 }
let counter_store = createStore(CounterState { count: 0 })

export fn CounterCard() -> Element {
    let state = useStore(counter_store)
    let inc = fn() {
        let cur = counter_store.get()
        counter_store.set(CounterState { count: cur.count + 1 })
    }
    return (
        <Col className="p-4 gap-3 rounded-lg bg-[#161922] border border-[#2a2f3d]">
            <Text className="text-lg font-semibold text-white">
                {\`Count: \${state.count}\`}
            </Text>
            <Row className="gap-2">
                <Button className="px-3 py-1.5 rounded bg-blue-600 text-white" onClick={inc}>
                    Increment
                </Button>
            </Row>
        </Col>
    )
}`,
    verifyCmd: 'arca fmt --check src/ && arca lint --deny-warnings src/',
    docsUrl: `${REPO_ROOT}/tree/main/pkg/react`,
  },
  {
    slug: 'tutorials/wasm-and-wasi',
    title: '4. Direct Zero-Dep WASM & WASI',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'WebAssembly',
    summary:
      'Emit sub-kilobyte .wasm binaries, a 1.5 KB JS loader, standalone HTML bundles, and WASI Preview 1 modules straight from Rust.',
    paragraphs: [
      'Inspired by minimal single-file compilers, `crates/arca-backend/src/wasm_bin.rs` encodes valid WebAssembly binary modules directly from AIR — zero `wasm-bindgen`, zero Emscripten, zero `wasi-sdk`, and zero `lld` needed.',
      'Pass `--emit-js` to generate the 1.5 KB zero-dependency Node/browser loader (`loadArcaWasm`), `--bundle-html` to produce a single-file runnable HTML page, `--emit-wat` for readable text format, or `--target=wasi` for WASI Preview 1 runtimes.',
    ],
    install: {
      label: 'Compile & Run in Node.js or Browser',
      snippet: `# Browser JS ABI + 1.5 KB loader + standalone HTML
arca build fib.arca --target=wasm --emit-js --bundle-html -o dist/fib.wasm

# Execute exported main() in Node.js using the emitted loader
node -e '
  const fs = require("fs");
  const { loadArcaWasm } = require("./dist/fib.js");
  loadArcaWasm(fs.readFileSync("./dist/fib.wasm")).then((api) => {
    console.log("main() =", api.exports.main());
  });
'

# WASI Preview 1 binary (360 bytes for fib!)
arca build fib.arca --target=wasi -o dist/fib_wasi.wasm`,
      prereqs: 'arca v0.2.0 only (Node.js optional for testing locally)',
      note: 'Verified sizes: fib.wasm = 368 B, fib.js = 1.5 KB, fib.html = 2.8 KB, fib_wasi.wasm = 360 B.',
    },
    apiGroups: [
      {
        title: 'WASM CLI Flags',
        rows: [
          { symbol: '--target=wasm', signature: 'JS ABI (default)', description: 'Emits .wasm binary + output.wat with arca_alloc bump allocator and UTF-8 string helpers.' },
          { symbol: '--target=wasi', signature: 'WASI Preview 1', description: 'Emits standalone WASI module importing fd_write / proc_exit.' },
          { symbol: '--emit-js / --wasm-js', signature: '1.5 KB loader', description: 'Writes <out>.js exposing loadArcaWasm(), writeCStr(), and readCStr().' },
          { symbol: '--bundle-html', signature: 'Single-file HTML', description: 'Embeds base64 WASM + JS runtime into an open-in-browser HTML file.' },
        ],
      },
    ],
    exampleTitle: 'fib.arca — Compiles to 368 Bytes of Pure WASM',
    exampleCode: `export fn fib(n: i64) -> i64 {
    if n <= 1 { return n }
    return fib(n - 1) + fib(n - 2)
}

export fn main() -> i64 {
    return fib(10)
}`,
    verifyCmd: 'arca build fib.arca --target=wasm --emit-js --bundle-html -o dist/fib.wasm',
    docsUrl: `${REPO_ROOT}/blob/main/crates/arca-backend/src/wasm_bin.rs`,
  },
  {
    slug: 'tutorials/js-ts-bundler',
    title: '5. Zero-node_modules Bundler & HMR Dev Server',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'Bundler',
    summary:
      'Strip TypeScript, transform JSX, extract CSS, generate Source Map v3, and serve live-reloading dev builds using only the arca binary.',
    paragraphs: [
      'Arca v0.2.0 includes `crates/arca-bundler` — a pure-Rust, zero-dependency JS/TS/JSX/CSS bundler built directly into the `arca` CLI. No `package.json`, no `node_modules`, and no npm install required for lightweight frontends or hybrid WASM apps.',
      'During development, `arca dev` serves files over HTTP/1.1 with on-the-fly TS/JSX transformation and injects an `/__arca_hmr` SSE snippet that reloads the browser automatically when files change.',
    ],
    install: {
      label: 'Bundle Production Assets & Start Dev Server',
      snippet: `# Bundle TS/TSX/CSS into a single minified IIFE + CSS + Source Map v3
arca bundle --minify --sourcemap src/main.tsx -o dist/app.js

# Or emit an ES module bundle with a custom JSX pragma
arca bundle --format=esm --jsx-factory=h src/main.tsx -o dist/app.mjs

# Execute with Node.js
node dist/app.js

# Start zero-dep HMR dev server (SSE /__arca_hmr)
arca dev . --port=5173`,
      prereqs: 'arca v0.2.0 only (no npm, bun, or node_modules required)',
    },
    apiGroups: [
      {
        title: 'Bundler Features & Flags',
        rows: [
          { symbol: '-o / --out <path>', signature: 'Default: dist/app.js', description: 'Output path; automatically emits <out>.css and <out>.map when applicable.' },
          { symbol: '--minify / -m', signature: 'Compact output', description: 'Strips comments and collapses whitespace safely.' },
          { symbol: '--sourcemap', signature: 'Source Map v3 JSON', description: 'Generates valid v3 source map and appends sourceMappingURL comment.' },
          { symbol: '--format=iife|esm', signature: 'Default: iife', description: 'Scope-isolated module registry with hoisted/deferred named exports.' },
          { symbol: 'arca dev [dir] --port=N', signature: 'Default port: 5173', description: 'HTTP/1.1 server with instant TS/JSX transform and SSE live reload.' },
        ],
      },
    ],
    exampleTitle: 'src/main.tsx — Multi-File TS, JSX & CSS Input',
    exampleCode: `import "./style.css";
import { add } from "./math";

function h(tag: string, props: any, ...children: any[]): string {
  const cls = props && props.className ? \` class="\${props.className}"\` : "";
  return \`<\${tag}\${cls}>\${children.join("")}</\${tag}>\`;
}

const sum: number = add(20, 22);
console.log(h("div", { className: "card" }, sum));`,
    verifyCmd: 'arca bundle --minify --sourcemap src/main.tsx -o dist/app.js && node dist/app.js',
    docsUrl: `${REPO_ROOT}/tree/main/crates/arca-bundler`,
  },
  {
    slug: 'tutorials/crypto-web-capabilities',
    title: '6. Sans-I/O Packages, Capabilities & Crypto',
    group: 'tutorials',
    groupLabel: 'Tutorials (v0.2.0)',
    badge: 'Security',
    summary:
      'Audit host capabilities across 90 first-party packages, compose sans-I/O HTTP/SQLite/Web3 cores, and inspect live symbols as an AI agent.',
    paragraphs: [
      '85 of Arca’s 90 first-party packages in `pkg/` are pure sans-I/O (`caps = []` in `arca.toml`). Any direct or transitive host access (`Fs`, `Net`, `Process`, `Env`, `Stdio`, `Clock`, `Random`, `Db`, `Scheduler`, `Ffi`) must be explicitly declared and approved via `[[grant]]` — enforced by `arca pkg audit`.',
      'Wave 1–4 added pure-Arca `std/crypto` (`sha`, `mac_kdf`, `chacha`, `ct`), `pkg/uint`, `pkg/merkle`, `pkg/rlp`, `pkg/secp256k1`, `pkg/config`, `pkg/noise`, and deepened `pkg/http` (`:param` Router + WS upgrade), `pkg/bsqlite` (SQL + CRC32 WAL replay), `pkg/tls` (TLS 1.3 records), and `pkg/vt`. Note: pure-Arca crypto is tested against official FIPS/RFC vectors, **not** independently audited; use `--cgo` under `needs { Ffi }` for audited external native crypto in compliance-critical production.',
    ],
    install: {
      label: 'Capability Audit & AI Agent Symbol Introspection',
      snippet: `# 1. Verify direct & transitive host capabilities (90/90 pkg/ pass)
arca pkg audit

# 2. Query live stdlib and package signatures (instead of grepping docs)
arca map library/std --sig --docs
arca map pkg/ --sig
arca show hmac_sha256
arca guide list

# 3. Run integrated tests
arca test`,
      prereqs: 'arca v0.2.0 CLI and repository stdlib/pkg directories',
    },
    apiGroups: [
      {
        title: 'Flagship Pure-Arca Packages (v0.2.0)',
        rows: [
          { symbol: 'std/crypto', signature: 'sha, mac_kdf, chacha, ct', description: 'SHA-1/256, Keccak-256, SHA3-256, HMAC-SHA256, PBKDF2, ChaCha20 (FIPS/RFC tested).' },
          { symbol: 'pkg/http + std/ws', signature: 'Router, cookies, CORS, WS', description: 'Chunked HTTP codec, :param routing, RFC 6455 WebSocket handshake/frames.' },
          { symbol: 'pkg/bsqlite', signature: 'SQL + CRC32 WAL', description: 'SQLite3 binary primitives, in-memory CREATE/INSERT/SELECT/DELETE/DROP & WAL replay.' },
          { symbol: 'pkg/secp256k1 / rlp', signature: 'U256, Merkle, EIP-55', description: 'Ethereum RLP, EIP-55 checksummed addresses, Merkle inclusion proofs & ECC.' },
          { symbol: 'pkg/tls + pkg/noise', signature: 'RFC 8446 records', description: 'TLS 1.3 hkdf_expand_label, ChaCha20+HMAC record sealing & Noise handshake.' },
        ],
      },
    ],
    exampleTitle: 'Pure Sans-I/O Hashing & Capability Boundary',
    exampleCode: `import { ByteBuf } from "std/bytes"
import { sha256 } from "std/crypto/sha"
import { hmac_sha256 } from "std/crypto/mac_kdf"

// Pure function: zero host capabilities required!
export fn sign_payload(secret: string, body: string) -> string {
    let key = ByteBuf.from_string(secret)
    let digest = sha256(ByteBuf.from_string(body))
    return hmac_sha256(key, digest).to_hex()
}

fn main() -> i32 {
    println(sign_payload("dev-key", "hello arca v0.2.0"))
    0
}`,
    verifyCmd: 'arca pkg audit && arca run src/main.arca',
    docsUrl: `${REPO_ROOT}/blob/main/pkg/README.md`,
  },
]
