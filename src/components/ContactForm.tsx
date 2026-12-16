import { useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { EXPERIENCES } from '@/data/experiences';
import { SITE, whatsappUrl } from '@/data/site';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { goToWhatsApp, openPendingTab } from '@/lib/whatsappTab';

/**
 * Enquiry form.
 *
 * Submits by opening a WhatsApp thread with the answers already composed into
 * the first message — it does NOT POST anywhere. That is deliberate: there is no
 * backend, and the previous version silently failed against a `/api/contact`
 * route that does not exist, so every lead typed into it was lost. WhatsApp is
 * also the channel the benchmarking found is already winning in this market.
 *
 * The form still earns its place next to the plain "chat with us" button: an
 * empty chat box makes the visitor compose a trip brief from scratch, which is
 * where they stall. Answering five short fields is easier, and it hands the
 * business a qualified enquiry (dates, party size, interest) instead of "hola".
 *
 * If a backend arrives later, `onSubmit` is the only place that changes.
 */

const schema = z.object({
  name: z.string().trim().min(1),
  // Optional: the reply goes to WhatsApp, so demanding an email here would add
  // friction to a field the business does not actually need to respond.
  email: z.string().trim().email().optional().or(z.literal('')),
  dates: z.string().trim().optional(),
  guests: z.string().trim().optional(),
  interest: z.string().optional(),
  // Any text counts: the only error shown is "required", so a length minimum
  // reads as a bug to someone who already typed something.
  message: z.string().trim().min(1),
});

type FormValues = z.infer<typeof schema>;

const field =
  'w-full border-b border-line-strong bg-transparent py-2.5 text-sm outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ember';
const labelCls = 'text-xs uppercase tracking-[0.12em] text-ink-muted';

export function ContactForm({ className }: { className?: string }) {
  const { t } = useTranslation();
  const uid = useId();
  const [sent, setSent] = useState(false);
  const liveRef = useRef<HTMLParagraphElement>(null);

  // Holds the tab opened synchronously on click, before RHF's async
  // validation runs. window.open() only counts as user-initiated if called
  // with no await/promise in between it and the click — react-hook-form's
  // handleSubmit resolves the zod schema through a promise, and that gap is
  // enough for Safari/iOS to silently block the popup (no console error, the
  // button just looks dead). Opening blank first and navigating it once
  // validation resolves keeps the tab tied to the original gesture.
  const popupRef = useRef<Window | null>(null);

  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onBlur' });

  function onSubmit(v: FormValues) {
    const L = (k: string) => t(`contact.form.${k}`);
    const label = v.interest
      ? t(`experiences.${v.interest}.title`)
      : t('contact.form.interestAny');

    // Labelled lines rather than a prose blob: the business reads these on a
    // phone, and a scannable brief is what makes the lead actionable.
    const lines = [
      t('contact.form.waIntro'),
      '',
      `${L('name')}: ${v.name}`,
      `${L('interest')}: ${label}`,
      v.dates ? `${L('dates')}: ${v.dates}` : null,
      v.guests ? `${L('guests')}: ${v.guests}` : null,
      v.email ? `${L('email')}: ${v.email}` : null,
      '',
      `${L('message')}: ${v.message}`,
    ].filter((l) => l !== null);

    // Opened in a new tab so the visitor keeps the site behind them — losing the
    // page to a WhatsApp redirect ends the session for anyone who was still
    // browsing, and on desktop wa.me can dead-end on the download screen.
    // Tracked first: goToWhatsApp may navigate this page away.
    track('generate_lead', { form: 'contact', interest: v.interest || 'any' });
    goToWhatsApp(popupRef.current, whatsappUrl(lines.join('\n')));
    popupRef.current = null;

    setSent(true);
    liveRef.current?.focus();
  }

  const err = (k: keyof FormValues, msg: string) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-xs text-ember">
        {t(msg)}
      </p>
    ) : null;

  const a11y = (k: keyof FormValues) => ({
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined,
  });

  return (
    <form
      onSubmit={(e) => {
        // Must run before await: this is the last point in the call stack
        // still inside the trusted click event.
        // Only when the answers are valid, so a typo doesn't flash an empty tab.
        popupRef.current = schema.safeParse(getValues()).success ? openPendingTab() : null;
        setSent(false);
        return handleSubmit(onSubmit)(e);
      }}
      noValidate
      className={cn('space-y-7', className)}
    >
      <div>
        <label htmlFor={`${uid}-name`} className={labelCls}>
          {t('contact.form.name')}
        </label>
        <input
          id={`${uid}-name`}
          autoComplete="name"
          {...register('name')}
          {...a11y('name')}
          className={cn(field, 'mt-1.5')}
        />
        {err('name', 'contact.form.required')}
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-dates`} className={labelCls}>
            {t('contact.form.dates')}
          </label>
          <input
            id={`${uid}-dates`}
            placeholder={t('contact.form.datesPlaceholder')}
            {...register('dates')}
            className={cn(field, 'mt-1.5')}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-guests`} className={labelCls}>
            {t('contact.form.guests')}
          </label>
          <input
            id={`${uid}-guests`}
            inputMode="numeric"
            placeholder={t('contact.form.guestsPlaceholder')}
            {...register('guests')}
            className={cn(field, 'mt-1.5')}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-interest`} className={labelCls}>
          {t('contact.form.interest')}
        </label>
        <select
          id={`${uid}-interest`}
          defaultValue=""
          {...register('interest')}
          className={cn(field, 'mt-1.5')}
        >
          <option value="" className="bg-surface text-ink">
            {t('contact.form.interestAny')}
          </option>
          {EXPERIENCES.map((e) => (
            <option key={e.i18nKey} value={e.i18nKey} className="bg-surface text-ink">
              {t(`experiences.${e.i18nKey}.title`)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${uid}-email`} className={labelCls}>
          {t('contact.form.email')}{' '}
          <span className="normal-case tracking-normal text-ink-muted/70">
            {t('contact.form.optional')}
          </span>
        </label>
        <input
          id={`${uid}-email`}
          type="email"
          autoComplete="email"
          {...register('email')}
          {...a11y('email')}
          className={cn(field, 'mt-1.5')}
        />
        {err('email', 'contact.form.invalidEmail')}
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className={labelCls}>
          {t('contact.form.message')}
        </label>
        <textarea
          id={`${uid}-message`}
          rows={4}
          placeholder={t('contact.form.messagePlaceholder')}
          {...register('message')}
          {...a11y('message')}
          className={cn(field, 'mt-1.5 resize-none')}
        />
        {err('message', 'contact.form.required')}
      </div>

      <Button type="submit" size="lg" className="gap-2">
        {t('contact.form.submit')}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Button>

      {/* The button leaves for WhatsApp, so the confirmation has to explain what
          happened — otherwise a blocked popup looks like a silent failure. */}
      <p
        ref={liveRef}
        tabIndex={-1}
        aria-live="polite"
        className="text-sm leading-relaxed outline-none"
      >
        {sent && (
          <span className="text-ink-soft">
            {t('contact.form.whatsappOpened')}{' '}
            <a href={`mailto:${SITE.email}`} className="text-ember underline">
              {SITE.email}
            </a>
          </span>
        )}
      </p>

      <p className="text-xs text-ink-muted/80">{t('contact.form.privacy')}</p>
    </form>
  );
}
