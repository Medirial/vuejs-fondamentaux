import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Sans ce plugin, Vite ne saurait pas quoi faire d'un fichier .vue : il le traiterait
// comme du texte. C'est lui qui decoupe le monofichier en script, template et style.
export default defineConfig({
  plugins: [vue()]
})
