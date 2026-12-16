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
