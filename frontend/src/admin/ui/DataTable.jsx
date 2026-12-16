import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { EmptyState, Skeleton } from './LayoutPrimitives';

export default function DataTable({
  columns = [],
  data = [],
  pageSize = 8,
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  onRowClick,
  onRowReorder,
}) {
  const [page, setPage] = useState(1);
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const slice = data.slice(startIndex, safePage * pageSize);

  if (loading) {
    return (
      <div className="adm-table-container" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <Skeleton height={34} />
        <Skeleton height={44} />
        <Skeleton height={44} />
        <Skeleton height={44} />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="adm-table-container">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className="adm-table-container">
      <div className="adm-table-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={col.thStyle}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row, rIdx) => {
              const globalIdx = startIndex + rIdx;
              const isDragging = dragIdx === globalIdx;
              const isDragOver = overIdx === globalIdx && dragIdx !== null && dragIdx !== globalIdx;
              return (
                <tr
                  key={row.id || rIdx}
                  draggable={!!onRowReorder}
                  onDragStart={(e) => {
                    if (!onRowReorder) return;
                    setDragIdx(globalIdx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(globalIdx));
                  }}
                  onDragOver={(e) => {
                    if (!onRowReorder) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (overIdx !== globalIdx) setOverIdx(globalIdx);
                  }}
                  onDrop={(e) => {
                    if (!onRowReorder) return;
                    e.preventDefault();
                    if (dragIdx !== null && dragIdx !== globalIdx) {
                      onRowReorder(dragIdx, globalIdx);
                    }
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{
                    cursor: onRowReorder ? 'grab' : onRowClick ? 'pointer' : undefined,
                    opacity: isDragging ? 0.5 : 1,
                    background: isDragOver ? 'rgba(168, 201, 74, 0.12)' : undefined,
                    boxShadow: isDragOver ? 'inset 0 2px 0 var(--adm-lime-d)' : undefined,
                    transition: 'background 0.15s ease, opacity 0.15s ease',
                  }}
                >
                  {columns.map((col) => (
                    <td key={col.key} style={col.tdStyle}>
                      {col.render ? col.render(row, globalIdx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {data.length > pageSize && (
        <div className="adm-table-footer">
          <span>
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, data.length)} of {data.length}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /> Prev
            </Button>
            <span style={{ padding: '0 6px', fontWeight: 600 }}>{safePage} / {totalPages}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
