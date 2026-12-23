const paths = {
  brand: 'M4 5v14h16M7 15l4-4 3 2.5L20 7m-5 0h5v5',
  overview: 'M4 4h7v9H4V4Zm9 0h7v5h-7V4Zm0 9h7v7h-7v-7Zm-9 4h7v3H4v-3Z',
  inbox: 'M3 13h5l2 3h4l2-3h5M5.5 5h13L21 13v6H3v-6L5.5 5Z',
  calendar: 'M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  chevron: 'm9 18 6-6-6-6',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  check: 'm5 12 4 4L19 6',
  alert: 'M12 7v6m0 3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  info: 'M12 17v-6m0-3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  close: 'm18 6-12 12M6 6l12 12',
  question: 'M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4m0 3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  search: 'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m-7 5h12',
} as const

export type IconName = keyof typeof paths

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
