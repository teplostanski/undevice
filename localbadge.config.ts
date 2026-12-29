import { defineConfig } from 'localbadge'

export default defineConfig({
  outputDir: 'badges/',
  coverage: {
    fileName: 'coverage',
    badge: {
      label: 'coverage',
      color: '#24994f',
      labelColor: 'black',
      style: 'flat',
    },
  },
  bundleSize: {
    entry: {
      core: './dist/index.mjs',
      express: './dist/express/index.mjs',
      fastify: './dist/fastify/index.mjs',
    },
    badge: {
      color: '#2e62d3',
      labelColor: 'black',
      style: 'flat',
    },
    core: {
      fileName: 'core-size',
      badge: { label: 'core size' },
    },
    express: {
      fileName: 'express-adapter',
      badge: { label: 'size' },
      platform: 'node',
    },
    fastify: {
      fileName: 'fastify-adapter',
      badge: { label: 'size' },
      platform: 'node',
    },
  },
})
