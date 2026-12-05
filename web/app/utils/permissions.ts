import type { EventItem, User } from '~/types/api'

export function canManageEvent(user: User | null, event: Pick<EventItem, 'club_id'>): boolean {
  if (!user) return false
  return user.role === 'admin' || (user.role === 'organizer' && user.clubs.some(club => club.id === event.club_id))
}
