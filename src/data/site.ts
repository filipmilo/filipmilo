export const site = {
  title: 'filipmilo',
  description:
    'Backend engineer interested in distributed systems and software architecture. Currently building Tessera, a BitTorrent client in Rust.',
} as const;

export const navigation = [
  { label: '/about me', href: '/about/' },
  { label: '/now', href: '/#now' },
  { label: '/projects', href: '/#projects' },
  { label: '/blog', href: '/blog/' },
  { label: '/cv', href: '/cv.pdf' },
] as const;

export const profiles = [
  { label: 'GitHub', href: 'https://github.com/filipmilo' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/filip-milosevic-740a01207/' },
  { label: 'RSS', href: '/rss.xml' },
] as const;
