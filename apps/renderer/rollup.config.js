import nodeResolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import swc from '@rollup/plugin-swc';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';
import { visualizer } from 'rollup-plugin-visualizer';
import { readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const isProduction = process.env.NODE_ENV === 'production';
const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

export default {
  input: 'src/client.tsx',
  output: {
    file: 'dist/client.js',
    format: 'esm',
    sourcemap: !isProduction,
    generatedCode: {
      preset: 'es2015',
    },
    inlineDynamicImports: true,
  },
  plugins: [
    // Replace process.env.NODE_ENV with actual value
    replace({
      'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
      preventAssignment: true,
    }),
    // Compile TypeScript and JSX using SWC (very fast)
    swc({
      jsc: {
        target: 'es2020',
        parser: {
          syntax: 'typescript',
          tsx: true,
        },
        transform: {
          react: {
            runtime: 'automatic',
          },
        },
      },
      module: {
        type: 'es6',
      },
    }),
    // Convert CommonJS modules to ES6 (for npm packages that use CJS)
    commonjs(),
    // Resolve node_modules
    nodeResolve({
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      preferBuiltins: false,
    }),
    // Minify in production
    isProduction && terser({
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      format: {
        comments: false,
      },
    }),
    // Generate bundle analysis (metafile equivalent)
    visualizer({
      filename: 'stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true,
      template: 'treemap',
    }),
    visualizer({
      filename: 'stats-list.html',
      open: false,
      gzipSize: true,
      brotliSize: true,
      template: 'list',
    }),
  ],
  // External dependencies (served via CDN in HTML)
  external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
  // Tree-shaking configuration
  treeshake: {
    moduleSideEffects: false,
    propertyReadSideEffects: false,
    unknownGlobalSideEffects: false,
  },
};
