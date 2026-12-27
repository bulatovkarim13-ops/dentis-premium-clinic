import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import './theme.css'
import './styles.css'
import './pages.css'
import './mobile.css'

createRoot(document.getElementById('root')!).render(<App />)
