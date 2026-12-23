import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const yol = (p) => fileURLToPath(new URL(p, import.meta.url));

/** Derleme bitince dist'teki dosyaların listesiyle sw.js'i üretir. */
function cevrimdisi() {
  let cikti;
  return {
    name: 'cevrimdisi',
    apply: 'build',
    configResolved: (c) => void (cikti = join(c.root, c.build.outDir)),
    closeBundle() {
      const f = readdirSync(cikti, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile() && !['sw.js', 'OFL.txt'].includes(d.name))
        .map((d) => relative(cikti, join(d.parentPath, d.name)).replaceAll('\\', '/'))
        .sort();
      const h = createHash('sha1');
      for (const x of f) h.update(x).update(readFileSync(join(cikti, x)));
      const sw = readFileSync(yol('./src/sw.js'), 'utf8')
        .replace('pa-__SURUM__', `pa-${h.digest('hex').slice(0, 10)}`)
        .replace('= __DOSYALAR__', `= ${JSON.stringify(f)}`);
      writeFileSync(join(cikti, 'sw.js'), sw);
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [cevrimdisi()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  // test: gerçek Google girişi yerine sahte giriş. emu: gerçek giriş kodu, Firebase emülatörünün projesi.
  resolve: {
    alias:
      mode === 'test'
        ? [{ find: './giris.js', replacement: yol('./e2e/sahte-giris.js') }]
        : mode === 'emu'
          ? [{ find: './ayar-firebase.js', replacement: yol('./e2e-emu/ayar-emu.js') }]
          : [],
  },
  test: { include: ['tests/**/*.test.js'], environment: 'node' },
}));
