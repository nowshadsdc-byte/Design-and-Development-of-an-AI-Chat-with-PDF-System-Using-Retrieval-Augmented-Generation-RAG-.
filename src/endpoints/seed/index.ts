import type { Payload, PayloadRequest } from 'payload'

import { getServerSideURL } from '@/utilities/getURL'
import { ragAbout } from './rag-about'
import { ragHome } from './rag-home'

// Next.js revalidation errors are normal when seeding the database without a server running.
// Seeding only resets website content (pages, header, footer, settings) —
// users, uploaded PDFs and conversations are never touched.
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding website content...')

  payload.logger.info('— Clearing pages...')
  await payload.db.deleteMany({ collection: 'pages', req, where: {} })
  await payload.db.deleteVersions({ collection: 'pages', req, where: {} })

  payload.logger.info('— Seeding pages (home, about)...')
  // sequential: keeps createdAt ordering predictable
  await payload.create({
    collection: 'pages',
    depth: 0,
    context: { disableRevalidate: true },
    data: ragHome,
    req,
  })
  const aboutPage = await payload.create({
    collection: 'pages',
    depth: 0,
    context: { disableRevalidate: true },
    data: ragAbout,
    req,
  })

  payload.logger.info('— Seeding globals...')

  const custom = (label: string, url: string) => ({ link: { type: 'custom' as const, label, url } })
  const aboutLink = {
    link: {
      type: 'reference' as const,
      label: 'About',
      reference: { relationTo: 'pages' as const, value: aboutPage.id },
    },
  }

  await payload.updateGlobal({
    slug: 'header',
    req,
    data: {
      subtitle: 'IIT-JU • PGDIT Project',
      loginLabel: 'Login',
      registerLabel: 'Register',
      chatLabel: 'Open Chat',
      navItems: [
        custom('Team', '/#team'),
        custom('Project Summary', '/#summary'),
        custom('How It Works', '/#how-it-works'),
        custom('Tech Stack', '/#tech-stack'),
        aboutLink,
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'footer',
    req,
    data: {
      description: 'Institute of Information Technology (IIT-JU), Jahangirnagar University',
      address: 'Savar, Dhaka-1342, Bangladesh • PGDIT Batch 28, Fall 2025',
      credits: 'Developed by Sirajul Salekin Nowshad & Joyanta Biswas',
      supervisor: 'Supervised by Prof. Fahima Tabassum • IIT, Jahangirnagar University',
      navItems: [
        custom('Home', '/'),
        aboutLink,
        custom('Chat Workspace', '/chat'),
        custom('Login', '/login'),
        custom('Register', '/register'),
      ],
    },
  })

  // Keep an uploaded logo / favicon if the admin already set one
  const current = await payload.findGlobal({ slug: 'website-settings', depth: 0, req })
  await payload.updateGlobal({
    slug: 'website-settings',
    req,
    data: {
      websiteName: current?.websiteName || 'RAG PDF Intelligence',
      title: current?.title || 'Intelligent Chat-with-PDF System (RAG) | IIT-JU PGDIT Project',
      url: current?.url || getServerSideURL(),
    },
  })

  payload.logger.info('Seeded website content successfully!')
}
