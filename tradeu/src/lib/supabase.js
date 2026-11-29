import { createClient } from '@supabase/supabase-js'
import {
  loadBolts,
  loadCompletedLessonIds,
  loadXp,
  mergeExtras,
  saveBolts,
  saveCompletedLessonIds,
  saveXp,
  snapshotExtras,
} from './progress'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anonKey ? createClient(url, anonKey) : null

export function isSyncAvailable() {
  return Boolean(supabase)
}

export async function sendMagicLink(email) {
  if (!supabase) throw new Error('Account sync is not configured')
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}${window.location.pathname === '/learn' ? '/learn' : '/play'}` },
  })
  if (error) throw error
}

export async function syncProgress(progress) {
  if (!supabase) return
  const { data } = await supabase.auth.getUser()
  if (!data.user) return
  const row = {
    user_id: data.user.id,
    completed_lessons: progress.completedLessonIds,
    bolts: progress.bolts,
    xp: progress.xp,
    extras: progress.extras,
    updated_at: new Date().toISOString(),
  }
  let { error } = await supabase.from('player_progress').upsert(row)
  // Tables created before the `extras` column existed: save the rest.
  if (error && /extras/.test(error.message ?? '')) {
    delete row.extras
    ;({ error } = await supabase.from('player_progress').upsert(row))
  }
  if (error) throw error
}

export async function syncLocalProgress() {
  return syncProgress({
    completedLessonIds: loadCompletedLessonIds(),
    bolts: loadBolts(),
    xp: loadXp(),
    extras: snapshotExtras(),
  })
}

export async function restoreProgress() {
  if (!supabase) return false
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return false

  const { data, error } = await supabase
    .from('player_progress')
    .select('*') // '*' so a table without the extras column still works
    .eq('user_id', userData.user.id)
    .maybeSingle()
  if (error || !data) return false

  const completed = [...new Set([...loadCompletedLessonIds(), ...(data.completed_lessons ?? [])])]
  const bolts = Math.max(loadBolts(), Number(data.bolts) || 0)
  const xp = Math.max(loadXp(), Number(data.xp) || 0)
  saveCompletedLessonIds(completed)
  saveBolts(bolts)
  saveXp(xp)
  mergeExtras(data.extras)
  return true
}

// Adds an email to the Daily Inspection list (supabase/daily_subscribers.sql).
// Signing up twice is fine: the duplicate is ignored.
// `pathStart` (YYYY-MM-DD) marks a 30-day path player; the email then
// sends their next day instead of the shared daily room.
export async function subscribeDaily({ email, source, utm, pathStart }) {
  if (!supabase) throw new Error('Supabase is not configured')
  const row = { email: email.trim().toLowerCase(), source, utm }
  if (pathStart) row.path_start = pathStart
  const { error } = await supabase.from('daily_subscribers').insert(row)
  if (error && error.code !== '23505') throw error
}
