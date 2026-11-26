import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cn } from 'cn'

function Button({
  className,
  variant = 'default',
  ...props
}: ButtonPrimitive.Props & { variant?: 'default' | 'secondary' }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-2 px-4 py-2 text-base font-semibold',
        'bg-(--button-color) text-(--button-ink) transition-transform active:translate-y-px disabled:opacity-50',
        variant === 'default' ? '[--button-color:var(--ink)] [--button-ink:var(--bg)]' : '[--button-color:var(--surface)] [--button-ink:var(--ink)]',
        className,
      )}
      {...props}
    />
  )
}

export { Button }
