// app/layout.jsx
import './globals.css';

export const metadata = {
    title: 'MATSA - Turnos',
    description: 'Solicitud de turnos de diagnóstico por imagen',
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
        <body>{children}</body>
        </html>
    );
}
