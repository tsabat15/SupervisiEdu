'use server'

import { randomInt } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/src/utils/supabase/server'
import { createAdminClient } from '@/src/utils/supabase/admin'
import type { UserRole } from '@/src/types/database'

async function requireAdmin(): Promise<{ error?: string }> {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Tidak terautentikasi.' }

  const { data: profile } = (await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()) as unknown as { data: { role: string } | null }
  if (!profile || profile.role !== 'admin') {
    return { error: 'Hanya administrator yang dapat mengelola pengguna.' }
  }
  return {}
}

function createTemporaryPassword(length = 12): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join('')
}

export async function createUser(data: {
  fullName: string
  nip: string
  role: UserRole
}): Promise<{ error?: string }> {
  const auth = await requireAdmin()
  if (auth.error) return auth
  if (!['admin', 'guru', 'kepsek'].includes(data.role)) {
    return { error: 'Peran pengguna tidak valid.' }
  }

  const supabase = createAdminClient()
  const nip = data.nip.trim()
  const email = `${nip}@sistem.lokal`

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: nip,
    email_confirm: true,
  })

  if (authError) return { error: authError.message }

  const { error: profileError } = await supabase.from('profiles').insert({
    id: authData.user.id,
    full_name: data.fullName.trim(),
    email,
    role: data.role,
    nip,
  } as never)

  if (profileError) {
    await supabase.auth.admin.deleteUser(authData.user.id)
    return { error: profileError.message }
  }

  revalidatePath('/dashboard/admin/pengguna')
  return {}
}

export async function bulkCreateUsers(
  users: Array<{ fullName: string; nip: string; role: UserRole }>
): Promise<{ success: number; failed: number; errors: string[] }> {
  const result = { success: 0, failed: 0, errors: [] as string[] }

  for (const user of users) {
    const res = await createUser(user)
    if (res.error) {
      result.failed++
      result.errors.push(`${user.nip}: ${res.error}`)
    } else {
      result.success++
    }
  }

  return result
}

export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const auth = await requireAdmin()
  if (auth.error) return auth

  const supabase = createAdminClient()

  // Delete profile first to satisfy FK constraint if CASCADE is not configured
  await supabase.from('profiles').delete().eq('id', userId)

  const { error } = await supabase.auth.admin.deleteUser(userId)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin/pengguna')
  return {}
}

export async function resetUserPassword(
  userId: string,
): Promise<{ error?: string; temporaryPassword?: string }> {
  const auth = await requireAdmin()
  if (auth.error) return auth

  const temporaryPassword = createTemporaryPassword()
  const supabase = createAdminClient()
  const { error } = await supabase.auth.admin.updateUserById(userId, {
    password: temporaryPassword,
  })

  if (error) return { error: error.message }
  return { temporaryPassword }
}