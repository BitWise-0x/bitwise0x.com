import siteMetadata from '@/data/siteMetadata'
import Link from './Link'
import ContactButton from './ContactButton'
import { Mail, Github, X } from '@/components/social-icons/icons'

export default function Footer() {
  const links = [
    { label: 'GitHub', href: siteMetadata.github, Icon: Github },
    { label: 'X', href: siteMetadata.x, Icon: X },
  ]

  return (
    <footer className="ledger-footer col-span-full mt-4">
      <span>{`© BitWise · ${new Date().getFullYear()}`}</span>
      <span className="footer-links">
        <ContactButton>
          <Mail className="icon" />
          <span>Contact</span>
        </ContactButton>
        {links
          .filter((l) => l.href)
          .map(({ label, href, Icon }) => (
            <Link key={label} href={href} aria-label={label}>
              <Icon className="icon" />
              <span>{label}</span>
            </Link>
          ))}
      </span>
    </footer>
  )
}
