
import { Logo } from '@/components/logo';
import { company } from '@/company';

export const Header = ({ night = false }: { night?: boolean }) => (
  <header className={`gutter flex items-center justify-between gap-4 py-4 ${night ? 'absolute inset-x-0 top-0 z-10 text-moon feed:text-plum' : ''}`}>
    <a href="/" className="flex min-h-11 items-center">
      <Logo />
    </a>
    <nav aria-label="Main" className="flex gap-5 font-semibold sm:gap-8">
      <a href="/#how" className={`flex min-h-11 items-center underline-offset-4 hover:underline ${night ? 'feed:hidden' : ''}`}>
        How it works
      </a>
      <a href="/#all" className="flex min-h-11 items-center underline-offset-4 hover:underline">
        All features
      </a>
    </nav>
  </header>
);

const links = [
  ['/privacy', 'Privacy policy'],
  ['/terms', 'Terms of use'],
  ['/data-deletion', 'Delete your data'],
  ['/contact', 'Company and contact'],
] as const;

export const Footer = () => (
  <footer className="gutter bg-plum py-12 text-mist">
    <div className="flex flex-wrap justify-between gap-x-16 gap-y-8">
      <div className="text-moon">
        <Logo />
      </div>
      <nav aria-label="Legal" className="flex flex-wrap gap-x-8">
        {links.map(([href, name]) => (
          <a key={href} href={href} className="flex min-h-11 items-center text-moon underline-offset-4 hover:underline">
            {name}
          </a>
        ))}
      </nav>
    </div>
    <p className="mt-8 max-w-[75ch] text-[0.9375rem]">
      © 2026 {company.name}, {company.street}, {company.city}, {company.country}. Clipnap is not made, sponsored or
      endorsed by Meta, Google, TikTok or LinkedIn. Instagram and Threads are trademarks of Meta Platforms, Inc. The other
      names belong to their owners.
    </p>
  </footer>
);

/** A page of text with a title. */
export const Page = ({ title, lead, children }: { title: string; lead: React.ReactNode; children: React.ReactNode }) => (
  <>
    <Header />
    <main id="content" className="gutter pt-10 pb-24 sm:pt-16">
      <div className="mx-auto max-w-[62rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">{title}</h1>
        <div className="mt-6 max-w-[60ch] text-xl leading-normal text-slate">{lead}</div>
        <div className="prose mt-4">{children}</div>
      </div>
    </main>
    <Footer />
  </>
);
