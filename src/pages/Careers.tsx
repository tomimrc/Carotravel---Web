import { useTranslation } from 'react-i18next';
import { EnvelopeSimple } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { CareersForm } from '@/components/CareersForm';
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
        routeKey="careers"
        title={t('meta.careers.title')}
        description={t('meta.careers.description')}
        schema={[
          organizationSchema(locale),
          breadcrumbSchema(
            [
              { name: 'Caro Travel', key: 'home' },
              { name: t('careers.eyebrow'), key: 'careers' },
            ],
            locale,
          ),
        ]}
      />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pb-24 pt-24 md:px-8 md:pt-32 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div
          className="ember-glow pointer-events-none absolute -left-20 -top-10 -z-10 size-[36rem] opacity-70"
          aria-hidden="true"
        />
        <section data-reveal>
          <p className="kicker">{t('careers.eyebrow')}</p>
          <h1 className="mt-4 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.04]">
            {t('careers.title')}
          </h1>
          <p className="measure mt-5 text-lg leading-relaxed text-ink-muted">
            {t('careers.subtitle')}
          </p>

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
          </ul>
        </section>

        <section data-reveal>
          <p className="kicker">{t('careers.formEyebrow')}</p>
          <CareersForm className="mt-6" />
        </section>
      </div>
    </>
  );
}

Component.displayName = 'Careers';
