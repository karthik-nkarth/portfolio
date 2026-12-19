import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function auctionManifestPlugin() {
  return {
    name: 'auction-manifest-plugin',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      let auctionChunkFile = null
      let auctionCssFiles = []
      const sharedVendorChunks = {}

      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk') continue
        const facade = String(chunk.facadeModuleId || '').replace(/\\/g, '/')
        if (facade.endsWith('/src/pages/AuctionGame.jsx')) {
          auctionChunkFile = '/' + fileName.replace(/^\/+/, '')
          const cssSet = chunk.viteMetadata?.importedCss
          if (cssSet) {
            auctionCssFiles = Array.from(cssSet).map((c) => '/' + c.replace(/^\/+/, ''))
          }
        }
        if (['vendor', 'framer', 'firebase'].includes(chunk.name)) {
          sharedVendorChunks[chunk.name] = '/' + fileName.replace(/^\/+/, '')
        }
      }

      if (!auctionChunkFile) return
      let appVersion = null
      try {
        const verSrc = fs.readFileSync(path.resolve(__dirname, 'auction/version.js'), 'utf8')
        const m = verSrc.match(/AUCTION_APP_VERSION\s*=\s*['"]([^'"]+)['"]/)
        if (m) appVersion = m[1]
      } catch {
        appVersion = null
      }

      this.emitFile({
        type: 'asset',
        fileName: 'auction-manifest.json',
        source: JSON.stringify(
          {
            appVersion,
            js: auctionChunkFile,
            css: auctionCssFiles,
            sharedVendorChunks
          },
          null,
          2
        )
      })

      const indexAsset = bundle['index.html']
      if (indexAsset && typeof indexAsset.source === 'string') {
        const auctionTitle = 'IPL Auction Game | Game by Karthik Narayanan'
        const auctionDesc =
          'Play the live multiplayer IPL Cricket Auction Game - bid in real time, build a balanced 12-player squad, and compete on XI ratings.'
        const ogTags = [
          `<meta name="description" content="${auctionDesc}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="IPL Auction Game" />`,
          `<meta property="og:url" content="https://knaray.com/auction_game" />`,
          `<meta property="og:title" content="${auctionTitle}" />`,
          `<meta property="og:description" content="${auctionDesc}" />`,
          `<meta name="twitter:card" content="summary" />`,
          `<meta name="twitter:title" content="${auctionTitle}" />`,
          `<meta name="twitter:description" content="${auctionDesc}" />`
        ].join('\n    ')

        const auctionHtml = indexAsset.source
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${auctionTitle}</title>\n    ${ogTags}`)

        this.emitFile({
          type: 'asset',
          fileName: 'auction_game.html',
          source: auctionHtml
        })
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), auctionManifestPlugin()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          framer: ['framer-motion'],
          firebase: ['firebase/app', 'firebase/database']
        }
      }
    }
  }
})
