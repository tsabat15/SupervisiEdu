import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus } from 'lucide-react'
import { createServerClient } from '@/src/utils/supabase/server'
import GururSidebar from '@/src/components/dashboard/guru/GururSidebar'
import RmpListClient, { type RmpRow } from '@/src/components/dashboard/guru/RmpListClient'
import TahunAjaranArchive from '@/src/components/dashboard/TahunAjaranArchive'
import {
  getTahunAjaranRange,
  getTahunAjaranStartYear,
  getTahunAjaranStartYears,
} from '@/src/lib/tahun-ajaran'

export const dynamic = 'force-dynamic'

export default async function RmpRiwayatPage({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string }>
}) {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const currentStartYear = getTahunAjaranStartYear()
  const { tahun } = await searchParams
  const parsedYear = Number.parseInt(tahun ?? '', 10)
  const viewedStartYear =
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= currentStartYear
      ? parsedYear
      : currentStartYear
  const { startIso, endIso } = getTahunAjaranRange(viewedStartYear)

  const [{ data }, { data: archiveData }] = (await Promise.all([
    supabase
      .from('rmp_forms')
      .select('id, judul, tema, status, created_at')
      .eq('guru_id', user.id)
      .gte('created_at', startIso)
      .lt('created_at', endIso)
      .order('created_at', { ascending: false }),
    supabase
      .from('rmp_forms')
      .select('created_at')
      .eq('guru_id', user.id)
      .order('created_at', { ascending: false }),
  ])) as unknown as [
    { data: Omit<RmpRow, 'has_pending_deletion'>[] | null },
    { data: { created_at: string }[] | null },
  ]

  const baseRows = data ?? []
  const rmpIds = baseRows.map((r) => r.id)
  const archiveYears = getTahunAjaranStartYears(
    (archiveData ?? []).map((r) => r.created_at),
    currentStartYear,
  )

  let pendingSet = new Set<string>()
  if (rmpIds.length > 0) {
    const { data: pendingReqs } = (await supabase
      .from('rmp_deletion_requests')
      .select('rmp_id')
      .in('rmp_id', rmpIds)
      .eq('status', 'pending')) as unknown as { data: { rmp_id: string }[] | null }
    pendingSet = new Set((pendingReqs ?? []).map((p) => p.rmp_id))
  }

  const rows: RmpRow[] = baseRows.map((r) => ({
    ...r,
    has_pending_deletion: pendingSet.has(r.id),
  }))

  return (
    <div className="flex h-screen">
      <GururSidebar />

      <div className="flex-1 bg-slate-50 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-white border-b border-slate-200 pl-16 pr-4 py-4 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-lg md:text-xl font-bold text-slate-900">
              Modul Projek (RMP) Saya
            </h1>
            <p className="font-body text-xs md:text-sm text-slate-500 mt-0.5">
              {rows.length} modul terdaftar
            </p>
          </div>

          <Link
            href="/dashboard/guru/rmp/buat"
            className="inline-flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 rounded-lg font-body text-sm font-semibold text-[#002147] bg-gradient-to-r from-[#FFC600] to-[#F7A800] hover:brightness-105 shadow-md shadow-amber-500/20 transition self-start md:self-auto"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Buat RMP Baru
          </Link>
        </header>

        <main className="px-4 py-6 md:px-8 md:py-8">
          <div className="space-y-6">
            <RmpListClient rows={rows} />
            <TahunAjaranArchive
              basePath="/dashboard/guru/rmp"
              years={archiveYears}
              selectedYear={viewedStartYear}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
