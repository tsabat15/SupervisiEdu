'use client'

import { useState } from 'react'
import { Check, Copy, KeyRound, Trash2, Users, X } from 'lucide-react'
import type { Profile, UserRole } from '@/src/types/database'
import { deleteUser, resetUserPassword } from '@/src/app/dashboard/admin/pengguna/actions'
import Avatar from '@/src/components/dashboard/Avatar'

const ROLE_BADGE: Record<UserRole, { label: string; className: string }> = {
  admin: {
    label: 'Administrator',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  guru: {
    label: 'Guru',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  kepsek: {
    label: 'Kepala Sekolah',
    className: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  },
}

interface Props {
  users: Profile[]
  onToast: (type: 'success' | 'error', message: string) => void
}

export default function UserTable({ users, onToast }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [resettingId, setResettingId] = useState<string | null>(null)
  const [resetResult, setResetResult] = useState<{ name: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleDelete(user: Profile) {
    if (!confirm(`Hapus pengguna ${user.full_name}? Tindakan ini tidak dapat dibatalkan.`)) return
    setDeletingId(user.id)
    const result = await deleteUser(user.id)
    setDeletingId(null)
    if (result.error) {
      onToast('error', `Gagal menghapus: ${result.error}`)
    } else {
      onToast('success', `${user.full_name} berhasil dihapus.`)
    }
  }

  async function handleResetPassword(user: Profile) {
    if (!confirm(`Reset password ${user.full_name}? Password lama tidak akan dapat digunakan lagi.`)) {
      return
    }

    setResettingId(user.id)
    const result = await resetUserPassword(user.id)
    setResettingId(null)
    if (result.error || !result.temporaryPassword) {
      onToast('error', `Gagal mereset password: ${result.error ?? 'Password sementara tidak tersedia.'}`)
      return
    }

    setCopied(false)
    setResetResult({ name: user.full_name, password: result.temporaryPassword })
  }

  async function copyTemporaryPassword() {
    if (!resetResult) return
    await navigator.clipboard.writeText(resetResult.password)
    setCopied(true)
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-100 shadow-md p-12 text-center">
        <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="font-body text-sm text-slate-400">Belum ada pengguna terdaftar.</p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-100 shadow-md overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="bg-[#002147]">
              <th className="font-body font-semibold text-white/80 text-left px-6 py-4">Pengguna</th>
              <th className="font-body font-semibold text-white/80 text-left px-6 py-4">NIP</th>
              <th className="font-body font-semibold text-white/80 text-left px-6 py-4">Peran</th>
              <th className="font-body font-semibold text-white/80 text-left px-6 py-4">Terdaftar</th>
              <th className="font-body font-semibold text-white/80 text-left px-6 py-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => {
              const badge = ROLE_BADGE[user.role] ?? ROLE_BADGE.guru
              return (
                <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.full_name} avatarUrl={user.avatar_url} size="sm" />
                      <span className="font-body font-medium text-slate-800">{user.full_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-body text-slate-500 font-mono text-xs">
                    {user.nip ?? '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block font-body text-xs font-semibold px-2.5 py-1 rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-body text-slate-400 text-xs">
                    {new Date(user.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleResetPassword(user)}
                        disabled={resettingId === user.id}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-amber-50 hover:text-amber-600 transition-colors disabled:opacity-40"
                        aria-label={`Reset password ${user.full_name}`}
                        title="Reset password"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user)}
                        disabled={deletingId === user.id}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-400 transition-colors disabled:opacity-40"
                        aria-label="Hapus pengguna"
                        title="Hapus pengguna"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {resetResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900">Password sementara</h2>
                <p className="font-body text-sm text-slate-500 mt-1">
                  Berikan password ini kepada {resetResult.name}. Password lama sudah tidak berlaku.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetResult(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2 mt-5">
              <code className="flex-1 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 font-mono text-base font-semibold tracking-wider text-slate-900">
                {resetResult.password}
              </code>
              <button
                type="button"
                onClick={copyTemporaryPassword}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#002147] px-3 py-3 font-body text-sm font-semibold text-white hover:bg-[#003765]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>
            <p className="mt-4 font-body text-xs text-amber-700">
              Password ini hanya ditampilkan pada dialog ini. Simpan atau salin sebelum menutup.
            </p>
          </div>
        </div>
      )}
    </>
  )
}