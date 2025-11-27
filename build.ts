#!/usr/bin/env bun
import { chmodSync } from 'fs';
import { existsSync } from 'fs';

console.log('Building with Bun...');

// Build CommonJS output for GenAI (main library)
await Bun.build({
  entrypoints: ['./src/GenAI.ts'],
  outdir: './dist',
  target: 'node',
  format: 'cjs',
  naming: '[dir]/[name].js',
  minify: false,
  sourcemap: 'external',
});

console.log('✓ Built CommonJS bundle: dist/GenAI.js');

// Build ESM output for GenAI
await Bun.build({
  entrypoints: ['./src/GenAI.ts'],
  outdir: './dist',
  target: 'node',
  format: 'esm',
  naming: '[dir]/[name].mjs',
  minify: false,
  sourcemap: 'external',
});

console.log('✓ Built ESM bundle: dist/GenAI.mjs');

// Build Refactor CLI executable
await Bun.build({
  entrypoints: ['./src/Refactor.ts'],
  outdir: './dist',
  target: 'node',
  format: 'cjs',
  naming: '[dir]/[name].js',
  minify: false,
  sourcemap: 'external',
});

console.log('✓ Built Refactor CLI: dist/Refactor.js');

// Create index.js that exports from GenAI.js for backward compatibility
const indexContent = `// Main entry point
module.exports = require('./GenAI.js');
`;

await Bun.write('./dist/index.js', indexContent);
console.log('✓ Created dist/index.js');

// Create index.mjs that exports from GenAI.mjs
const indexMjsContent = `// ES Module entry point
export * from './GenAI.mjs';
export { default } from './GenAI.mjs';
`;

await Bun.write('./dist/index.mjs', indexMjsContent);
console.log('✓ Created dist/index.mjs');

// Create refactor.js wrapper with shebang
const refactorContent = `#!/usr/bin/env node
require('./Refactor.js');
`;

await Bun.write('./dist/refactor.js', refactorContent);
console.log('✓ Created dist/refactor.js');

// Set executable permissions on refactor.js
if (existsSync('./dist/refactor.js')) {
  chmodSync('./dist/refactor.js', 0o755);
  console.log('✓ Made dist/refactor.js executable');
}

// Generate TypeScript declarations using tsc with build config
console.log('\nGenerating TypeScript declarations...');
const proc = Bun.spawn(['bunx', 'tsc', '--project', 'tsconfig.build.json'], {
  stdout: 'inherit',
  stderr: 'inherit',
});

await proc.exited;

if (proc.exitCode === 0) {
  console.log('✓ Generated .d.ts files');
  console.log('\n✨ Build complete!');
} else {
  console.error('⚠ Warning: TypeScript declaration generation failed');
  process.exit(1);
}
