import type { Metadata } from 'next';

import { company } from '@/company';
import { Address, Mail } from '@/components/address';
import { Page } from '@/components/frame';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What the Clipnap app and clipnap.com know about you, why, who else sees it, and how to delete it.',
  alternates: { canonical: '/privacy' },
};

export default function Privacy() {
  return (
    <Page
      title="Privacy policy"
      lead={
        <>
          <p>
            Clipnap keeps what it needs to sign you in and connect your Instagram. We do not sell your data, show ads or
            track you.
          </p>
          <p className="mt-4 text-base">In force from December 28, 2026.</p>
        </>
      }>
      <h2>Who is responsible</h2>
      <p>
        {company.name} makes Clipnap and decides how your data is used (the “controller” in European law). In this policy
        “we” means {company.name}. It covers the Clipnap app and the website clipnap.com.
      </p>
      <div className="mt-4">
        <Address />
      </div>

      <h2>The app is still in development</h2>
      <p>
        Clipnap is a test version, used by us and by people we invite. This policy describes what that version does today.
        It does not receive your videos, photos or sound, and it sends nothing about you to an artificial intelligence
        service. When we add editing, captions or results, we will change this policy first and tell you in the app or by
        email before your data is used in a new way.
      </p>

      <h2>What we keep in the app, and why</h2>
      <dl>
        <div>
          <dt>Your account</dt>
          <dd>
            Your email address, and your name if you add one. We use the address to sign you in with a code and to write to
            you about your account.
          </dd>
        </div>
        <div>
          <dt>Your choices</dt>
          <dd>
            What you want help with, whether you run your own accounts, a business or clients, the app’s language and your
            time zone. The app reads the time zone from your phone. We use these to set up the app for you.
          </dd>
        </div>
        <div>
          <dt>Your profiles</dt>
          <dd>The profiles you run in Clipnap: their name, topic, language and audience countries, if you add them.</dd>
        </div>
        <div>
          <dt>Your Instagram connection</dt>
          <dd>
            Only if you connect Instagram: your Instagram account number and username, the permissions you gave, and the
            access key (token) that Meta gives us with its end date. See the next section.
          </dd>
        </div>
        <div>
          <dt>Technical records</dt>
          <dd>
            Our servers’ logs contain your IP address, the time and the kind of request. We use them to keep the service
            safe and to find faults.
          </dd>
        </div>
        <div>
          <dt>On your phone</dt>
          <dd>
            Your sign-in is kept in the phone’s protected storage, and a few settings, such as the language, in the app.
            They stay on the phone.
          </dd>
        </div>
        <div>
          <dt>Emails you send us</dt>
          <dd>Your address and what you wrote, so that we can answer.</dd>
        </div>
      </dl>
      <p>You do not have to give us any of this, but without an email address there is no account.</p>

      <h2>Instagram</h2>
      <p>
        You connect Instagram on Meta’s own page. We never see your Instagram or Facebook password. Meta asks you to allow
        Clipnap to:
      </p>
      <ul>
        <li>see your basic account information. Today we read only the account number and the username</li>
        <li>see your posts’ results. We need this for the results screens we are building, and we do not read them yet</li>
        <li>publish posts. This is being built and tested on our own account. We do not post for you unless you ask</li>
        <li>manage comments and messages, if Meta lists them. We do not use these permissions yet</li>
      </ul>
      <p>
        The access key is stored encrypted on our server and is never sent to your phone. We use data from Instagram only
        to give you the features of Clipnap. We do not sell it, use it for ads or pass it to data brokers. You can{' '}
        <a href="/data-deletion">end the connection and have the data deleted</a> at any time.
      </p>

      <h2>Who else handles the data</h2>
      <p>These companies work for us or are needed for the connection, and get only what their job needs:</p>
      <dl>
        <div>
          <dt>Supabase</dt>
          <dd>Our database, sign-in and server functions. The database is in the European Union.</dd>
        </div>
        <div>
          <dt>Resend</dt>
          <dd>Sends the emails with your sign-in code. It gets your email address and that email.</dd>
        </div>
        <div>
          <dt>Titan</dt>
          <dd>Our mailbox. It holds the emails you exchange with us.</dd>
        </div>
        <div>
          <dt>Meta</dt>
          <dd>
            Runs Instagram and the page where you connect it. Meta uses your data under{' '}
            <a href="https://www.facebook.com/privacy/policy/">its own privacy policy</a>.
          </dd>
        </div>
        <div>
          <dt>GitHub</dt>
          <dd>Hosts this website. See “This website” below.</dd>
        </div>
      </dl>
      <p>
        We also hand over data when a law or a court requires it, and to a new owner if Clipnap is ever sold, who must then
        keep to this policy. We do not sell or share personal information for advertising, and have never done so.
      </p>

      <h2>Where the data is</h2>
      <p>
        The app’s database is in the European Union. We are a company in the United States, and some of the companies above
        work there too, so your data can be seen or handled outside your country. Where European or British law asks for it,
        we rely on the European Commission’s standard contract clauses or on another safeguard the law accepts. Write to us
        for details.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Account, choices, profiles and Instagram connection: until you ask us to delete them, or delete the account.</li>
        <li>After your request: deleted within 30 days, and gone from backups within another 30 days.</li>
        <li>Technical records: for the short time our hosting companies keep them, longer only to look into an attack or a fault.</li>
        <li>Emails with us: up to one year after the last one, longer only if a law requires it.</li>
      </ul>

      <h2>This website</h2>
      <p>
        clipnap.com has no cookies, no visitor statistics, no forms and no content loaded from other companies. The demo on
        the first page runs in your browser and records nothing. The site is hosted by GitHub, which records visitors’ IP
        addresses for security. Read{' '}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub’s privacy statement
        </a>
        .
      </p>

      <h2>Our legal reasons</h2>
      <p>If the law of the European Union or the United Kingdom applies to you, we rely on:</p>
      <ul>
        <li>our agreement with you, for your account, choices, profiles and the Instagram connection you ask for</li>
        <li>our legitimate interest in a safe, working service and in answering you, for technical records and emails</li>
        <li>a legal duty, when a law makes us keep or hand over something</li>
      </ul>
      <p>We make no decisions about you by computer alone that have legal or similarly serious effects.</p>

      <h2>Your rights</h2>
      <p>
        Wherever you live, you can ask us for a copy of your data, to correct it, to delete it, to move it to another
        service, or to limit how we use it. You can object to a use, and you can take back a permission you gave at any time. Write to <Mail subject="My data" />. To have data deleted, follow the steps on{' '}
        <a href="/data-deletion">Delete your data</a>. We answer within 30 days, it costs
        nothing, and we never treat you worse for asking. We may need to check that the account is yours.
      </p>
      <p>
        If you are not happy with our answer, tell us and we will look at it again. In the European Union and the United
        Kingdom you can also complain to the data protection authority where you live.
      </p>

      <h2>Children</h2>
      <p>
        Clipnap is not for anyone under 16, and we do not knowingly keep their data. If you think a child has an account,
        write to us and we will delete it.
      </p>

      <h2>Safety</h2>
      <p>
        Data travels encrypted, each account can reach only its own data, and Instagram access keys are encrypted once more
        in storage. No service is perfectly safe. If something happens that puts your data at risk, we will tell you and the
        authorities as the law requires.
      </p>

      <h2>Changes</h2>
      <p>
        When this policy changes, the date at the top changes too. If the change matters to you, we tell you in the app or
        by email before it applies.
      </p>
    </Page>
  );
}
