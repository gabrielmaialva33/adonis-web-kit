/// <reference path="../../config/inertia.ts" />

import '../css/app.css'
import { hydrateRoot } from 'react-dom/client'
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'

import { Root } from './root'
import { pageTitle } from './page_title'

createInertiaApp({
  progress: { color: 'var(--primary)' },

  title: pageTitle,

  resolve: async (name) => {
    /**
     * `resolvePageComponent` resolves to the page *module*; Inertia v3's
     * resolver contract wants the component itself.
     */
    const moduloPagina = await resolvePageComponent<{ default: ResolvedComponent }>(
      `../pages/${name}.tsx`,
      import.meta.glob<{ default: ResolvedComponent }>('../pages/**/*.tsx')
    )

    return moduloPagina.default
  },

  setup({ el, App, props }) {
    hydrateRoot(
      el,
      <Root>
        <App {...props} />
      </Root>
    )
  },
})
