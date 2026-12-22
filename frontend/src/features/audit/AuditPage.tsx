import { useQuery } from '@tanstack/react-query'
import { auditApi } from '@/api/endpoints'
import { Card, EmptyState, Table, Td } from '@/components/ui'

export function AuditPage() {
  const { data: logs = [], isLoading } = useQuery({ queryKey: ['audit-logs'], queryFn: auditApi.list })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Audit Log</h1>
        <p className="text-xs text-slate-500">Setiap perubahan catatan penting menyimpan aktor, nilai sebelum/sesudah, alasan, dan waktu.</p>
      </div>
      <Card>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : logs.length === 0 ? (
          <EmptyState title="Belum ada aktivitas tercatat" />
        ) : (
          <Table headers={['Waktu', 'Aktor', 'Tindakan', 'Objek', 'Alasan', 'Sebelum → Sesudah']}>
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/70">
                <Td className="whitespace-nowrap text-xs">{new Date(l.waktu).toLocaleString('id-ID')}</Td>
                <Td className="text-xs font-medium">{l.aktor}</Td>
                <Td className="font-mono text-xs">{l.tindakan}</Td>
                <Td className="font-mono text-xs text-slate-500">{l.objek}#{l.objekId}</Td>
                <Td className="text-xs">{l.alasan ?? '—'}</Td>
                <Td className="max-w-xs break-all font-mono text-[11px] text-slate-500">
                  {JSON.stringify(l.sebelum)} → {JSON.stringify(l.sesudah)}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  )
}
