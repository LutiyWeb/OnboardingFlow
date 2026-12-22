const paths = {
  brand: 'M4 5v14h16M7 15l4-4 3 2.5L20 7m-5 0h5v5',
  overview: 'M4 4h7v9H4V4Zm9 0h7v5h-7V4Zm0 9h7v7h-7v-7Zm-9 4h7v3H4v-3Z',
  inbox: 'M3 13h5l2 3h4l2-3h5M5.5 5h13L21 13v6H3v-6L5.5 5Z',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  chevron: 'm9 18 6-6-6-6',
  check: 'm5 12 4 4L19 6',
  alert: 'M12 7v6m0 3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  info: 'M12 17v-6m0-3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  close: 'm18 6-12 12M6 6l12 12',
  question: 'M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4m0 3.5v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m-7 5h12',
  sidebar: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm4 0v16',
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
