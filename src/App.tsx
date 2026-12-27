import { useEffect, useState } from 'react'
import { ArcaCodeSlab } from './components/ArcaCodeSlab'
import { BenchmarkBench } from './components/BenchmarkBench'
import { EcosystemSection } from './components/EcosystemSection'
import { HeaderBar } from './components/HeaderBar'
import { SyntaxReference } from './components/SyntaxReference'
import { WikiView } from './components/WikiView'
import { findWikiArticle } from './data/librariesData'

function parseWikiHash(): string | null {
  const h = window.location.hash
  if (h.startsWith('#/wiki/')) return h.slice('#/wiki/'.length) || 'getting-started/overview'
  if (h.startsWith('#wiki/')) return h.slice('#wiki/'.length) || 'getting-started/overview'
  if (h === '#/wiki' || h === '#wiki') return 'getting-started/overview'
  return null
}

export function App() {
  const [cliMode, setCliMode] = useState<'install' | 'cranelift' | 'release' | 'wasm'>('install')
  const [copiedCli, setCopiedCli] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [wikiSlug, setWikiSlug] = useState<string | null>(() => parseWikiHash())

  useEffect(() => {
    const onHash = () => setWikiSlug(parseWikiHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]')
    if (wikiSlug) {
      const article = findWikiArticle(wikiSlug)
      document.title = `Arca Wiki — ${article.title} (v0.2.0)`
      metaDesc?.setAttribute('content', `${article.title}: ${article.summary}`)
    } else {
      document.title = 'Arca v0.2.0 — Fast like C. Readable by Humans & AI.'
      metaDesc?.setAttribute(
        'content',
        'Arca v0.2.0 compiles TypeScript-and-React ergonomics (.arca / .arcax + AOT Tailwind) straight to native binaries via self-contained Cranelift + arca-ld (zero C/Zig), C99 -O3, direct WASM/WASI, plus a built-in JS/TS/JSX bundler and 90 first-party packages.',
      )
    }
  }, [wikiSlug])

  const openWiki = (slug: string) => {
    setWikiSlug(slug)
    window.location.hash = `#/wiki/${slug}`
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openLandingSection = (sectionId: string) => {
    setWikiSlug(null)
    window.location.hash = `#${sectionId}`
    setMobileMenuOpen(false)
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    }, 30)
  }

  const cliCommand =
    cliMode === 'install'
      ? 'curl -fsSL https://raw.githubusercontent.com/ProjectArca/arca/main/scripts/install.sh | bash'
      : cliMode === 'cranelift'
        ? 'arca build src/main.arca'
        : cliMode === 'release'
          ? 'arca build src/main.arca --backend=c -O3'
          : 'arca build src/main.arca --target=wasm --bundle-html'

  const copyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand)
      setCopiedCli(true)
      window.setTimeout(() => setCopiedCli(false), 1600)
    } catch {
      setCopiedCli(false)
    }
  }

  return (
    <div className="page-shell">
      <HeaderBar
        wikiSlug={wikiSlug}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onOpenWiki={openWiki}
        onOpenLanding={openLandingSection}
      />

      {wikiSlug ? (
        <main id="wiki">
          <WikiView
            activeSlug={wikiSlug}
            onSelectSlug={(slug) => openWiki(slug)}
            onBackHome={() => openLandingSection('top')}
          />
        </main>
      ) : (
      <main id="top">
        <section className="hero-band">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1>
                Fast like C.
                <br />
                Readable by humans &amp; AI.
              </h1>
              <p className="hero-lead">
                Arca <strong>v0.2.0</strong> ships a self-contained{' '}
                <strong>Cranelift + <code>arca-ld</code></strong> toolchain (zero C/Zig required),{' '}
                <code>.arcax</code> JSX + AOT Tailwind UI, <strong>90 first-party packages</strong>,
                direct <code>.wasm</code>/WASI emission, and a zero-<code>node_modules</code>{' '}
                JS/TS/JSX bundler.
              </p>

              <div className="cli-strip">
                <div className="cli-mode-row" role="group" aria-label="Install and backend modes">
                  <button
                    type="button"
                    className={cliMode === 'install' ? 'is-active' : ''}
                    onClick={() => setCliMode('install')}
                  >
                    Install v0.2.0
                  </button>
                  <button
                    type="button"
                    className={cliMode === 'cranelift' ? 'is-active' : ''}
                    onClick={() => setCliMode('cranelift')}
                  >
                    Cranelift (Zero C/Zig)
                  </button>
                  <button
                    type="button"
                    className={cliMode === 'release' ? 'is-active' : ''}
                    onClick={() => setCliMode('release')}
                  >
                    C99 (-O3 Max Speed)
                  </button>
                  <button
                    type="button"
                    className={cliMode === 'wasm' ? 'is-active' : ''}
                    onClick={() => setCliMode('wasm')}
                  >
                    WASM / HTML
                  </button>
                </div>
                <div className="cli-command-box">
                  <code>
                    <span className="cli-prompt">$</span> {cliCommand}
                  </code>
                  <button type="button" onClick={copyCli}>
                    {copiedCli ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="hero-actions">
                <a
                  href="#/wiki/tutorials/hello-zero-c"
                  className="btn-solid"
                  onClick={(e) => {
                    e.preventDefault()
                    openWiki('tutorials/hello-zero-c')
                  }}
                >
                  Start v0.2.0 Tutorials
                </a>
                <a
                  href="#/wiki/getting-started/overview"
                  className="btn-outline"
                  onClick={(e) => {
                    e.preventDefault()
                    openWiki('getting-started/overview')
                  }}
                >
                  Docs &amp; Library Wiki
                </a>
              </div>

              <dl className="hero-measurements" aria-label="Audited Arca performance highlights">
                <div>
                  <dt>HTTP @ c=50 (-O3)</dt>
                  <dd>119,073 RPS</dd>
                </div>
                <div>
                  <dt>fib(38) Build</dt>
                  <dd>320 ms</dd>
                </div>
                <div>
                  <dt>WASM Binary</dt>
                  <dd>368 B</dd>
                </div>
                <div>
                  <dt>pkg/ Audit</dt>
                  <dd>90 / 90</dd>
                </div>
              </dl>
            </div>

            <div className="hero-workbench">
              <ArcaCodeSlab />
            </div>
          </div>
        </section>

        <div className="container">
          <BenchmarkBench />
          <SyntaxReference />
          <EcosystemSection onOpenWiki={openWiki} />

          <section className="quickstart-section" id="quickstart">
            <div className="quickstart-grid">
              <div>
                <h2>Complete Toolchain &amp; Getting Started</h2>
                <p>
                  One binary covers the full stack: self-contained <strong>Cranelift +{' '}
                  <code>arca-ld</code></strong> native cross-compilation (macOS arm64, Linux musl
                  x86_64/aarch64), optional <strong>C99 <code>-O3</code></strong> &amp; Go-style{' '}
                  <strong>CGO</strong> (<code>--cgo</code>), direct{' '}
                  <strong><code>.wasm</code>/WASI</strong> output, zero-<code>node_modules</code>{' '}
                  bundler (<code>arca bundle</code> / <code>arca dev</code>), JSX-aware{' '}
                  <code>arca fmt</code>, AST <code>arca lint</code>, and <code>arca pkg audit</code>.
                </p>
                <div className="doc-link-row">
                  <a
                    href="https://github.com/ProjectArca/arca/releases/tag/v0.2.0"
                    target="_blank"
                    rel="noreferrer"
                  >
                    v0.2.0 Release
                  </a>
                  <a
                    href="https://github.com/ProjectArca/arca/blob/main/CHANGELOG.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Changelog
                  </a>
                  <a
                    href="https://github.com/ProjectArca/arca/blob/main/README.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Getting Started
                  </a>
                  <a
                    href="https://github.com/ProjectArca/arca/blob/main/pkg/README.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    90 First-Party Packages
                  </a>
                </div>
              </div>
              <div className="quickstart-commands">
                <div>
                  <span>1. Self-contained native build (zero C/Zig)</span>
                  <code>arca build src/main.arca</code>
                </div>
                <div>
                  <span>2. Cross-compile static Linux ELF64 from macOS</span>
                  <code>arca build src/main.arca --target=x86_64-unknown-linux-musl</code>
                </div>
                <div>
                  <span>3. Direct WASM + standalone HTML bundle</span>
                  <code>arca build src/main.arca --target=wasm --bundle-html</code>
                </div>
                <div>
                  <span>4. Zero-node_modules TS/JSX bundle + HMR dev server</span>
                  <code>arca bundle --minify --sourcemap src/main.tsx -o dist/app.js</code>
                </div>
                <div>
                  <span>5. Format, lint, capability audit &amp; JSON diagnostics</span>
                  <code>arca fmt --check . &amp;&amp; arca lint . &amp;&amp; arca pkg audit</code>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <strong>arca-lang.pages.dev</strong>
            <span>Arca Systems-to-Web Language · Dual C &amp; Cranelift Backends</span>
          </div>
          <div className="footer-right">
            <a href="/llms.txt">llms.txt</a>
            <span>·</span>
            <a href="/llms-full.txt">llms-full.txt</a>
            <span>·</span>
            <a href="/sitemap.xml">sitemap.xml</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
