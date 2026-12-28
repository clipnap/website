import type { Metadata } from 'next';

import { company } from '@/company';
import { Address, Mail } from '@/components/address';
import { Page } from '@/components/frame';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'The rules for using the Clipnap app and clipnap.com.',
  alternates: { canonical: '/terms' },
};

export default function Terms() {
  return (
    <Page
      title="Terms of use"
      lead={
        <>
          <p>
            These terms are an agreement between you and {company.name} (“we”). They apply when you use the Clipnap app or
            clipnap.com. If you do not agree with them, please do not use Clipnap.
          </p>
          <p className="mt-4 text-base">In force from December 28, 2026.</p>
        </>
      }>
      <h2>Before the release</h2>
      <p>
        Clipnap is not in the app stores yet. Until then, only we and people we invite can use it. Features can change, stop working or disappear,
        and saved work can be lost, so keep your own copies of your videos. Using it is free today. Nothing on this website
        is an offer to sell something. If we add paid plans, you will see the price and the conditions first, and you pay
        only if you agree to them.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be at least 16, and old enough for Instagram where you live.</li>
        <li>If you use Clipnap for a company or a client, you must have their permission.</li>
        <li>Keep your email account safe, because our sign-in codes go there. Tell us if someone else got in.</li>
      </ul>

      <h2>Your content stays yours</h2>
      <p>
        You own what you bring to Clipnap and what you make with it. You allow us to store, copy and change it, and to send
        it to the networks you choose, only as far as that is needed to do what you asked for. This permission ends when you
        delete the content or your account, except for copies in backups, which disappear within 30 days after that.
      </p>
      <p>
        Use only videos, pictures, music and texts that you have the right to use, and ask the people you film. You are
        responsible for what you post.
      </p>

      <h2>Instagram and other networks</h2>
      <p>
        When you connect Instagram, its own rules still apply to you, and Meta can change or end the connection at any time.
        We are not part of Meta and we do not answer for its service. You can end the connection whenever you like. See{' '}
        <a href="/data-deletion">how</a>.
      </p>

      <h2>Automatic suggestions</h2>
      <p>
        When Clipnap edits or writes for you, it uses artificial intelligence. Its results can be wrong. Check them
        before you post, above all anything about health, money, law or other people. We do not promise views, followers or
        income.
      </p>

      <h2>What you may not do</h2>
      <ul>
        <li>break the law, or the rules of the networks you connect</li>
        <li>post spam, threats, hate, sexual content involving children, or content that deceives people to harm them</li>
        <li>use someone else’s account, work, face or voice without their permission</li>
        <li>attack or overload Clipnap, get around its limits, or try to reach other people’s data</li>
        <li>copy, sell or rent out the app itself, unless the law lets you</li>
      </ul>

      <h2>Our part</h2>
      <p>
        The app, its name, its logo and this website belong to {company.name}. You may use the app for its purpose while
        these terms apply. If you send us an idea for Clipnap, we may use it without owing you anything.
      </p>

      <h2>Ending it</h2>
      <p>
        You can stop at any time and <a href="/data-deletion">have your account deleted</a>. We can close or pause an
        account that breaks these terms or puts others at risk, and we can end the service. Where we can, we tell you
        first, so that you can save your things.
      </p>

      <h2>No guarantee</h2>
      <p>
        As far as the law allows, we provide Clipnap “as is” and “as available”. We do not promise that it will always work,
        be free of errors or suit a particular purpose, and we give no implied warranties of merchantability, fitness for a
        particular purpose or non-infringement.
      </p>

      <h2>Limits of our liability</h2>
      <p>
        As far as the law allows, we are not liable for indirect losses, lost profit, lost followers or lost content, and
        our total liability for everything connected with Clipnap is limited to 100 US dollars or what you paid us in the
        last 12 months, whichever is higher.
      </p>
      <p>
        Nothing in these terms limits liability that the law does not let us limit, for example for intent, gross
        negligence, death or injury. If you are a consumer, you keep all the rights that the law of the country where you
        live gives you.
      </p>

      <h2>Law and disputes</h2>
      <p>
        If something goes wrong, write to us first. Most things can be solved that way. These terms follow the law of the
        State of {company.state}, {company.country}, and its courts decide disputes. If you are a consumer, the mandatory
        rules of the country where you live also protect you, and you can go to the courts there.
      </p>

      <h2>Changes</h2>
      <p>
        We can change these terms as Clipnap grows. If a change matters to you, we tell you in the app or by email at least
        14 days before it applies. If you do not agree, you can stop using Clipnap and delete your account. If one part of
        these terms turns out not to be valid, the rest still applies.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <Mail subject="Terms" />.
      </p>
      <div className="mt-4">
        <Address />
      </div>
    </Page>
  );
}
