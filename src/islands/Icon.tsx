/** @jsxImportSource preact */
import { ICONS } from '~/lib/icons';

interface Props {
  name: keyof typeof ICONS | string;
  size?: number;
  class?: string;
  stroke?: number;
  'aria-label'?: string;
}

export default function Icon({ name, size = 20, class: cls = '', stroke = 1.75, ...rest }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      stroke-linecap="round"
      stroke-linejoin="round"
      class={cls}
      aria-hidden={(rest as any)['aria-label'] ? undefined : true}
      role={(rest as any)['aria-label'] ? 'img' : undefined}
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }}
    />
  );
}
