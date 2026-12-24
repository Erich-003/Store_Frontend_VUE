import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { es } from 'vuetify/locale'

export default createVuetify({
  locale: {
    locale: 'es',
    messages: { es },
  },
  theme: {
    defaultTheme: 'rikera',
    themes: {
      rikera: {
        dark: false,
        colors: {
          primary: '#0F6E6B',
          secondary: '#C46B2C',
          background: '#F6F3EE',
          surface: '#FFFFFF',
          error: '#B42318',
          success: '#1F7A4D',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg' },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined', density: 'comfortable' },
    VCard: { rounded: 'lg' },
  },
})
