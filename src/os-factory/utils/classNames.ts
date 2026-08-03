/**
 * OS Factory - ClassNames Utility
 * Combines conditional CSS class names safely.
 */
export function classNames(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
