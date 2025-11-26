'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiDelete, apiPut, apiPost } from '../../lib/api';

const PAGE_SIZE = 10;
const BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080';
export default function AdminPage() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchDoc, setSearchDoc] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [deletingId, setDeletingId] = useState(null);
    const [exporting, setExporting] = useState(false);


    useEffect(() => {
        setLoading(true);
        apiGet('/api/appointments')
            .then((data) => setAppointments(data || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const handleExportExcel = async () => {
        try {
            setError(null);
            setExporting(true);

            const res = await fetch(`${BASE_URL}/api/appointments/export`, {
                method: 'GET',
            });

            if (!res.ok) {
                const txt = await res.text().catch(() => '');
                throw new Error(txt || `Error HTTP ${res.status}`);
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = 'turnos.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'Error al exportar';
            setError(msg);
        } finally {
            setExporting(false);
        }
    };
    const filtered = useMemo(() => {
        if (!searchDoc.trim()) return appointments;
        return appointments.filter((a) =>
            (a.patient?.documentNumber || '')
                .toLowerCase()
                .includes(searchDoc.trim().toLowerCase())
        );
    }, [appointments, searchDoc]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

    const pageData = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filtered.slice(start, start + PAGE_SIZE);
    }, [filtered, currentPage]);

    const formatDate = (dt) => {
        if (!dt) return '';
        return new Date(dt).toLocaleDateString('es-AR');
    };

    const formatTime = (dt) => {
        if (!dt) return '';
        return new Date(dt).toLocaleTimeString('es-AR', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleDelete = async (id) => {
        if (!confirm('¿Eliminar este turno?')) return;
        setDeletingId(id);
        try {
            await apiDelete(`/api/appointments/${id}`);
            setAppointments((prev) => prev.filter((a) => a.id !== id));
        } catch (e) {
            alert('Error al eliminar: ' + e.message);
        } finally {
            setDeletingId(null);
        }
    };
    const handleEdit = async (a) => {
        const currentDate = a.startDateTime?.slice(0, 10); // "YYYY-MM-DD"
        const currentTime = a.startDateTime?.slice(11, 16); // "HH:mm"

        const newDate = prompt('Nueva fecha (YYYY-MM-DD):', currentDate);
        if (!newDate) return;
        const newTime = prompt('Nuevo horario (HH:mm):', currentTime);
        if (!newTime) return;

        try {
            const updated = await apiPut(`/api/appointments/${a.id}`, {
                date: newDate,
                time: newTime,
            });

            setAppointments((prev) =>
                prev.map((x) => (x.id === a.id ? updated : x))
            );
        } catch (e) {
            alert('Error al modificar: ' + e.message);
        }
    };

    return (
        <div className="matsa-page">
            <div className="matsa-shell">
                <header className="matsa-header">
                    <div className="matsa-logo">MATSA</div>
                    <nav className="matsa-nav">
                        <button className="matsa-nav-btn">Nosotros</button>
                        <button className="matsa-nav-btn">Servicios</button>
                        <button className="matsa-nav-btn">Staff Médico</button>
                        <button className="matsa-nav-btn">Ver Estudio</button>

                        <Link href="/" className="matsa-nav-btn">
                            Solicitar Turno
                        </Link>
                        <Link href="/admin" className="matsa-nav-btn matsa-nav-btn--primary">
                            Administrar
                        </Link>
                    </nav>
                </header>

                <main className="matsa-panel">
                    <div className="matsa-admin-header-row">
                        <div>
                            <input
                                className="matsa-search-input"
                                placeholder="CUIL / DNI"
                                value={searchDoc}
                                onChange={(e) => {
                                    setSearchDoc(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            <button className="matsa-nav-btn matsa-nav-btn--primary" style={{ marginLeft: 8 }}>
                                Buscar
                            </button>
                        </div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>
                            {filtered.length} turno(s) encontrados
                        </div>
                        <button
                            className="matsa-btn-secondary"
                            onClick={handleExportExcel}
                            disabled={exporting}
                        >
                            {exporting ? 'Exportando...' : 'Exportar a Excel'}
                        </button>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '24px 0', fontSize: 13 }}>
                            Cargando turnos...
                        </div>
                    ) : error ? (
                        <div className="matsa-alert matsa-alert--error">{error}</div>
                    ) : (
                        <>
                            <div className="matsa-admin-table-container">
                                <table className="matsa-admin-table">
                                    <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Apellido</th>
                                        <th>CUIL/DNI</th>
                                        <th>Estudio</th>
                                        <th>Especialista</th>
                                        <th>Horario</th>
                                        <th>Fecha</th>
                                        <th>Obra Social</th>
                                        <th>Acciones</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {pageData.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} style={{ textAlign: 'center', padding: 12 }}>
                                                No hay turnos para mostrar.
                                            </td>
                                        </tr>
                                    ) : (
                                        pageData.map((a) => (
                                            <tr key={a.id}>
                                                <td>{a.patient?.firstName || ''}</td>
                                                <td>{a.patient?.lastName || ''}</td>
                                                <td>{a.patient?.documentNumber || ''}</td>
                                                <td>{a.studyType?.name || ''}</td>
                                                <td>
                                                    {a.doctor
                                                        ? `Dr/a. ${a.doctor.lastName}`
                                                        : ''}
                                                </td>
                                                <td>{formatTime(a.startDateTime)}</td>
                                                <td>{formatDate(a.startDateTime)}</td>
                                                <td>{a.patient?.insuranceName || ''}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                                                        <button
                                                            className="matsa-btn-danger"
                                                            onClick={() => handleDelete(a.id)}
                                                            disabled={deletingId === a.id}
                                                        >
                                                            {deletingId === a.id ? 'Eliminando...' : 'Eliminar'}
                                                        </button>
                                                        <button
                                                            className="matsa-btn-secondary"
                                                            onClick={() =>
                                                                alert(
                                                                    'Modificar: acá podés abrir un modal o ir a /admin/' +
                                                                    a.id
                                                                )
                                                            }
                                                        >
                                                            Modificar
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginación */}
                            <div className="matsa-pagination">
                                <div style={{ fontSize: 12, color: '#6b7280' }}>
                                    Página {currentPage} de {totalPages}
                                </div>
                                <div className="matsa-page-buttons">
                                    <button
                                        className="matsa-page-btn"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    >
                                        ⟵ Anterior
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                                        (p) => (
                                            <button
                                                key={p}
                                                className={
                                                    'matsa-page-btn ' +
                                                    (p === currentPage ? 'matsa-page-btn--active' : '')
                                                }
                                                onClick={() => setCurrentPage(p)}
                                            >
                                                {p}
                                            </button>
                                        )
                                    )}
                                    <button
                                        className="matsa-page-btn"
                                        disabled={currentPage === totalPages}
                                        onClick={() =>
                                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                                        }
                                    >
                                        Siguiente ⟶
                                    </button>
                                </div>
                                <button className="matsa-btn-exit">Salir</button>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
