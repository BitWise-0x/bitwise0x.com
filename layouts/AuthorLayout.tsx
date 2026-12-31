import { ReactNode, SVGProps, ComponentType } from 'react'
import type { Authors } from 'contentlayer/generated'
import Image from '@/components/Image'
import Link from '@/components/Link'
import LedgerLead from '@/components/LedgerLead'
import ContactButton from '@/components/ContactButton'
import { Mail, Github, X } from '@/components/social-icons/icons'

interface Props {
  children: ReactNode
  content: Omit<Authors, '_id' | '_raw' | 'body'>
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, headline, avatar, occupation, company, twitter, github } = content

  const handle = (url?: string) => (url ? url.replace(/\/+$/, '').split('/').pop() : undefined)

  const links: { label: string; href?: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
    { label: handle(github) ?? 'GitHub', href: github, Icon: Github },
    { label: handle(twitter) ? `@${handle(twitter)}` : 'X', href: twitter, Icon: X },
  ]

  return (
    <div>
      <LedgerLead kicker="Operator" title="About">
        {occupation}
        {company ? ` · ${company}` : ''}
      </LedgerLead>

      <aside className="author-card">
        {avatar && <Image src={avatar} alt="" width={384} height={384} className="author-avatar" />}
        <div className="author-meta">
          <h3>{headline ?? name}</h3>
          {company && <p className="tag">{company}</p>}
          <ul className="author-links">
            <li>
              <ContactButton>
                <Mail className="icon" />
                Contact
              </ContactButton>
            </li>
            {links
              .filter((l) => l.href)
              .map(({ label, href, Icon }) => (
                <li key={label}>
                  <Link href={href as string}>
                    <Icon className="icon" />
                    {label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </aside>

      <div className="prose dark:prose-invert author-body max-w-none">{children}</div>
    </div>
  )
}
