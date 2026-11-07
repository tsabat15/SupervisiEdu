import Link from 'next/link'

interface Props {
  basePath: string
  years: number[]
  selectedYear: number
}

export default function TahunAjaranArchive({ basePath, years, selectedYear }: Props) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 md:p-6">
      <h2 className="font-heading text-base font-bold text-slate-900 mb-3">
        Arsip RMP
      </h2>
      <ul className="list-disc pl-5 space-y-2">
        {years.map((year) => {
          const label = `Tahun Ajaran ${year}/${year + 1}`
          const isSelected = year === selectedYear
          return (
            <li key={year} className="pl-1">
              {isSelected ? (
                <span className="font-body text-sm font-bold text-slate-900">{label}</span>
              ) : (
                <Link
                  href={`${basePath}?tahun=${year}`}
                  className="font-body text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {label}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
