import { useTranslation } from 'react-i18next';
import { EnvelopeSimple, ChatCircle, InstagramLogo } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { WhatsAppCta } from '@/components/WhatsApp';
import { ContactForm } from '@/components/ContactForm';
import { useLocale } from '@/hooks/useLocale';
import { SITE } from '@/data/site';
import { breadcrumbSchema, organizationSchema } from '@/lib/schema';

export function Component() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <>
      <Seo
        locale={locale}
        routeKey="contact"
        title={t('meta.contact.title')}
        description={t('meta.contact.description')}
        schema={[
          organizationSchema(locale),
          breadcrumbSchema(
            [
              { name: 'Caro Travel', key: 'home' },
              { name: t('nav.contact'), key: 'contact' },
            ],
            locale,
          ),
        ]}
      />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pb-24 pt-24 md:px-8 md:pt-32 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div className="ember-glow pointer-events-none absolute -left-20 -top-10 -z-10 size-[36rem] opacity-70" aria-hidden="true" />
        <section data-reveal>
          <p className="kicker">{t('contact.eyebrow')}</p>
          <h1 className="mt-4 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.04]">
            {t('contact.title')}
          </h1>
          <p className="measure mt-5 text-lg leading-relaxed text-ink-muted">
            {t('contact.subtitle')}
          </p>

          <div className="mt-9">
            <WhatsAppCta size="lg">{t('contact.whatsappCta')}</WhatsAppCta>
          </div>

          <ul className="mt-12 space-y-4 border-t border-line pt-8 text-sm">
            <li>
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex items-center gap-2.5 text-ink-soft transition-colors hover:text-ink"
              >
                <EnvelopeSimple className="size-4 text-ember" />
                {SITE.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2.5 text-ink-soft">
              <ChatCircle className="size-4 text-ember" />
              {SITE.phoneDisplay}
            </li>
            <li>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-ink-soft transition-colors hover:text-ink"
              >
                <InstagramLogo className="size-4 text-ember" />
                {SITE.instagramHandle}
              </a>
            </li>
          </ul>
        </section>

        <section data-reveal>
          <p className="kicker">{t('contact.or')}</p>
          <ContactForm className="mt-6" />
        </section>
      </div>
    </>
  );
}

Component.displayName = 'Contact';
