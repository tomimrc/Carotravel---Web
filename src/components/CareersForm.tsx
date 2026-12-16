import { useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { SITE, whatsappUrl } from '@/data/site';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { goToWhatsApp, openPendingTab } from '@/lib/whatsappTab';

/**
 * Job-application form. Same approach as ContactForm: no backend, submits by
 * opening a WhatsApp thread with the application already composed. See
 * ContactForm for why (no `/api` route exists, WhatsApp is the channel the
 * business actually answers on).
 */

const ROLE_KEYS = ['driverGuide', 'salesConcierge', 'operations', 'other'] as const;

const schema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().optional(),
  role: z.string().optional(),
  // Any text counts: the only error shown is "required", so a length minimum
  // reads as a bug to someone who already typed something.
  message: z.string().trim().min(1),
});

type FormValues = z.infer<typeof schema>;

const field =
  'w-full border-b border-line-strong bg-transparent py-2.5 text-sm outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ember';
const labelCls = 'text-xs uppercase tracking-[0.12em] text-ink-muted';

export function CareersForm({ className }: { className?: string }) {
  const { t } = useTranslation();
  const uid = useId();
  const [sent, setSent] = useState(false);
  const liveRef = useRef<HTMLParagraphElement>(null);

  // See ContactForm for why this has to be opened synchronously in the
  // native submit event, before react-hook-form's async validation runs.
  const popupRef = useRef<Window | null>(null);

  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onBlur' });

  function onSubmit(v: FormValues) {
    const L = (k: string) => t(`careers.form.${k}`);
    const roleLabel = v.role ? t(`careers.form.roles.${v.role}`) : L('roleAny');

    const lines = [
      t('careers.form.waIntro'),
      '',
      `${L('name')}: ${v.name}`,
      `${L('email')}: ${v.email}`,
      v.phone ? `${L('phone')}: ${v.phone}` : null,
      `${L('role')}: ${roleLabel}`,
      '',
      `${L('message')}: ${v.message}`,
    ].filter((l) => l !== null);

    // Tracked first: goToWhatsApp may navigate this page away.
    track('careers_application', { role: v.role || 'any' });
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
          {t('careers.form.name')}
        </label>
        <input
          id={`${uid}-name`}
          autoComplete="name"
          {...register('name')}
          {...a11y('name')}
          className={cn(field, 'mt-1.5')}
        />
        {err('name', 'careers.form.required')}
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-email`} className={labelCls}>
            {t('careers.form.email')}
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            autoComplete="email"
            {...register('email')}
            {...a11y('email')}
            className={cn(field, 'mt-1.5')}
          />
          {err('email', 'careers.form.invalidEmail')}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={labelCls}>
            {t('careers.form.phone')}{' '}
            <span className="normal-case tracking-normal text-ink-muted/70">
              {t('careers.form.optional')}
            </span>
          </label>
          <input
            id={`${uid}-phone`}
            type="tel"
            autoComplete="tel"
            {...register('phone')}
            className={cn(field, 'mt-1.5')}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-role`} className={labelCls}>
          {t('careers.form.role')}
        </label>
        <select
          id={`${uid}-role`}
          defaultValue=""
          {...register('role')}
          className={cn(field, 'mt-1.5')}
        >
          <option value="" className="bg-surface text-ink">
            {t('careers.form.roleAny')}
          </option>
          {ROLE_KEYS.map((k) => (
            <option key={k} value={k} className="bg-surface text-ink">
              {t(`careers.form.roles.${k}`)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className={labelCls}>
          {t('careers.form.message')}
        </label>
        <textarea
          id={`${uid}-message`}
          rows={4}
          placeholder={t('careers.form.messagePlaceholder')}
          {...register('message')}
          {...a11y('message')}
          className={cn(field, 'mt-1.5 resize-none')}
        />
        {err('message', 'careers.form.required')}
      </div>

      <Button type="submit" size="lg" className="gap-2">
        {t('careers.form.submit')}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Button>

      <p
        ref={liveRef}
        tabIndex={-1}
        aria-live="polite"
        className="text-sm leading-relaxed outline-none"
      >
        {sent && (
          <span className="text-ink-soft">
            {t('careers.form.whatsappOpened')}{' '}
            <a href={`mailto:${SITE.email}`} className="text-ember underline">
              {SITE.email}
            </a>
          </span>
        )}
      </p>

      <p className="text-xs text-ink-muted/80">{t('careers.form.privacy')}</p>
    </form>
  );
}
