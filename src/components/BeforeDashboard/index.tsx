import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>RAG PDF Intelligence — content dashboard</h4>
      </Banner>
      Here&apos;s how this site is managed:
      <ul className={`${baseClass}__instructions`}>
        <li>
          <SeedButton />
          {' to (re)create the Home and About pages, Header, Footer and Website Settings. Users, PDFs and conversations are not touched. Then '}
          <a href="/" target="_blank">
            visit your website
          </a>
          .
        </li>
        <li>
          <strong>Pages</strong> — edit the Home and About sections (blocks). <strong>Header / Footer</strong> — navigation
          and footer text. <strong>Website Settings</strong> — name, title, logo, URL and favicon.
        </li>
        <li>
          <strong>AI API Settings</strong> — connect the LLM, embedding and (optional) OCR models used by the PDF chat.
        </li>
        <li>
          <strong>Users</strong> — accounts registered on /register get the &quot;user&quot; role and can only use the chat
          workspace. Only &quot;admin&quot; users can open this panel.
        </li>
        <li>
          <strong>Chat Workspace</strong> — every user&apos;s uploaded PDF documents and conversations.
        </li>
      </ul>
    </div>
  )
}

export default BeforeDashboard
