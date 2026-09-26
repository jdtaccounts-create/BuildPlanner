import { createApp } from 'vue'
import { QBadge, QBtn, QCheckbox, QIcon, QInput, Quasar, Notify } from 'quasar'
import fr from 'quasar/lang/fr'
import 'quasar/dist/quasar.css'
import '@quasar/extras/roboto-font/roboto-font.css'
import '@quasar/extras/material-icons/material-icons.css'
import './style.css'
import '@dofus-companion/ui/styles.css'
import './compositions/buildGeometry.css'
import App from './App.vue'
import SpellZoneLab from './components/SpellZoneLab.vue'
import { UiCatalogHarness } from '@dofus-companion/ui'

const rootComponent = new URLSearchParams(window.location.search).has('ui-catalog')
  ? UiCatalogHarness
  : window.location.pathname === '/spellzone-lab'
    ? SpellZoneLab
    : App

createApp(rootComponent)
  .use(Quasar, {
    lang: fr,
    components: {
      QBadge,
      QBtn,
      QCheckbox,
      QIcon,
      QInput,
    },
    plugins: {
      Notify,
    },
  })
  .mount('#app')
