import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { documents } from './src/data/routes'
import { clinic } from './src/data/clinic'

const escapeText=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Build a real entry for every deep link in the same folder as the shared bundle.
// Direct loads, refreshes and subfolder hosting need no server rewrite rules.
const htmlPages:Plugin={
  name:'dentis-static-pages', apply:'build', enforce:'post',
  generateBundle: {
    order:'post',
    handler(_,bundle) {
      const index=bundle['index.html']
      if(index?.type!=='asset')throw Error('Missing HTML entry')
      const template=String(index.source)
      const links=documents.map(d=>`<li><a href="./${d.file}">${escapeText(d.title)}</a></li>`).join('')
      for(const doc of documents){
        if(!/^[a-z0-9-]+\.html$/.test(doc.file))throw Error('Invalid slug '+doc.file)
        const html=template
          .replace(/<title>.*?<\/title>/,()=>`<title>${escapeText(doc.title)}</title>`)
          .replace(/<meta name="description"[^>]+>/,()=>`<meta name="description" content="${escapeText(doc.description)}" />`)
          .replace(/<noscript>.*?<\/noscript>/,()=>`<noscript><article style="padding:5vw"><h1>${escapeText(doc.title)}</h1><p>${escapeText(doc.description)}</p><p>${escapeText(clinic.demo)} Включите JavaScript для интерактивного просмотра.</p><nav><ul>${links}</ul></nav></article></noscript>`)
        if(doc.file==='index.html')index.source=html
        else this.emitFile({type:'asset',fileName:doc.file,source:html})
      }
    }
  }
}
export default defineConfig({
  base:'./',
  plugins:[react(),htmlPages],
  build:{target:'es2022',chunkSizeWarningLimit:600}
})
