// Bake the static terrain into three SVG images. The game paints live effects
// in a separate overlay rather than repainting thousands of terrain paths.
import { build } from 'esbuild'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = new URL('../', import.meta.url)
const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(project),
  stdin: {
    contents: "import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {Battlefield} from './src/skydefense/BastionArt.jsx'; export default [0,1,2].map(mission=>renderToStaticMarkup(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 1000 560'},React.createElement(Battlefield,{mission,gate:'split'}))))",
    resolveDir: fileURLToPath(project),
  },
  platform: 'node', format: 'esm', bundle: true, write: false,
  banner: { js: "import {createRequire} from 'node:module';const require=createRequire(process.cwd()+'/package.json');" },
})
const { default: plates } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))
// Requires Inkscape and ImageMagick only when manually regenerating artwork.
const scratch = await mkdtemp(join(tmpdir(), 'studio-bastion-'))
try {
  for (let i = 0; i < plates.length; i++) {
    const source = join(scratch, 'stage.svg'), raster = join(scratch, 'stage.png')
    await writeFile(source, plates[i])
    execFileSync('inkscape', [source, '--export-width=1800', '--export-filename='+raster])
    execFileSync('magick', [raster,'-strip','-quality','89',fileURLToPath(new URL('src/skydefense/plates/'+['ember','reef','crown'][i]+'.webp', project))])
  }
} finally {
  await rm(scratch,{recursive:true,force:true})
}
