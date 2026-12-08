import type { SVGProps } from 'react'

const icons = {
  atlas: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6 6-6-6 6-6',
  close: 'm6 6 12 12M18 6 6 18',
  target: 'M12 3v4m0 10v4M3 12h4m10 0h4M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Zm-5 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
  cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 5 8-5M12 12.5V21',
  chevron: 'm6 9 6 6 6-6',
  orbit: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM3 16c2 2 8 1 13-2s7-7 5-8-8 0-13 3-7 6-5 7Z',
}

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & {name: keyof typeof icons}) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={icons[name]} /></svg>
}
