import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const button = cva(
  // Tactile press (-translate-y on hover, settle + scale down on active) is
  // the physical feedback the taste-skill asks CTAs for; motion stays
  // transform/opacity only. The active:scale reads as a firm press — matters
  // most on WhatsApp CTAs, where the click navigates away instantly and
  // hover/lift states never get to register.
  'group/btn inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-sans text-sm font-semibold transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // The commercial CTA. Ember with canvas-dark text — high contrast, the
        // single accent carrying the whole page (taste-skill colour lock).
        primary: 'bg-ember text-canvas hover:bg-ember-deep',
        outline: 'border border-line-strong text-ink hover:border-ink hover:bg-surface hover:text-canvas',
        ghost: 'text-ink hover:bg-surface-2',
        // Reserved for the floating affordance, where recognition beats palette.
        whatsapp: 'bg-[#25D366] text-[#0b3d1f] hover:bg-[#1eb855]',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        md: 'h-11 px-6',
        lg: 'h-13 px-8 text-[0.9375rem]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps
  extends ComponentProps<'button'>,
    VariantProps<typeof button> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(button({ variant, size }), className)} {...props} />;
}
