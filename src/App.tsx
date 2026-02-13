import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  Wallet,
  Fuel,
  Activity,
  Save,
  LayoutDashboard,
  AlertCircle
} from 'lucide-react';

// --- 1. Definición de Tipos (Igual al Backend DTO) ---
interface Jornada {
  id?: number;
  fecha: string;
  kmInicial: number;
  kmFinal: number;
  totalViajes: number;
  ingresosBrutos: number;
  gastoCombustible: number;
  gastoArriendo: number;
  ahorroOperativo: number;
  // Campos calculados por el backend/frontend
  gananciaNeta?: number;
  rentabilidadPorKm?: number;
  kmRecorridos?: number;
  totalEgresos?: number;
}

// Configuración de Axios
const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1'
});

function App() {
  // --- 2. Estado de la Aplicación ---
  const [jornadas, setJornadas] = useState<Jornada[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Estado del Formulario
  const [formData, setFormData] = useState<Jornada>({
    fecha: new Date().toISOString().split('T')[0], // Hoy
    kmInicial: 0,
    kmFinal: 0,
    totalViajes: 0,
    ingresosBrutos: 0,
    gastoCombustible: 0,
    gastoArriendo: 0,
    ahorroOperativo: 0
  });

  // --- 3. Efectos y Funciones ---

  // Cargar datos al iniciar
  useEffect(() => {
    fetchJornadas();
  }, []);

  const fetchJornadas = async () => {
    try {
      const res = await api.get<Jornada[]>('/jornadas');
      // Ordenamos por fecha descendente (lo más nuevo primero)
      setJornadas(res.data.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()));
    } catch (err) {
      console.error("Error conectando al backend", err);
      setError('No se pudo conectar con el servidor Spring Boot.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'fecha' ? value : Number(value) // Convertir a número si no es fecha
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Enviamos los datos al Backend
      await api.post('/jornadas', formData);

      // Si todo sale bien: recargamos lista y limpiamos form
      await fetchJornadas();
      setFormData({
        ...formData,
        kmInicial: formData.kmFinal,
        kmFinal: 0,
        totalViajes: 0,
        ingresosBrutos: 0,
        gastoCombustible: 0
      });
      alert('¡Jornada registrada con éxito! 🚀');
    } catch (err: any) {
      // Capturamos el error 400 del GlobalExceptionHandler
      const mensaje = err.response?.data?.mensaje || 'Error al registrar la jornada';
      setError(mensaje);
    } finally {
      setLoading(false);
    }
  };

  // --- 4. Cálculo de KPIs (Totales) ---
  const totalGanancias = jornadas.reduce((sum, j) => sum + (j.gananciaNeta || 0), 0);
  const totalKm = jornadas.reduce((sum, j) => sum + (j.kmRecorridos || 0), 0);
  const rentabilidadPromedio = totalKm > 0 ? (totalGanancias / totalKm).toFixed(2) : 0;

  // --- 5. Renderizado (JSX) ---
  return (
    <div className="min-h-screen p-6 md:p-10">

      {/* HEADER */}
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <LayoutDashboard className="text-brand-green" />
            Driver Finance
          </h1>
          <p className="text-slate-400 mt-1">Gestión inteligente para conductores profesionales</p>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-sm text-slate-500">Backend Status</p>
          <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            Spring Boot Online
          </span>
        </div>
      </header>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <KpiCard
          title="Ganancia Total Histórica"
          value={`$${totalGanancias.toLocaleString()}`}
          icon={<Wallet />}
          color="text-brand-green"
        />
        <KpiCard
          title="Rentabilidad / KM"
          value={`$${rentabilidadPromedio}`}
          icon={<Activity />}
          color="text-brand-blue"
        />
        <KpiCard
          title="KM Recorridos"
          value={`${totalKm} km`}
          icon={<TrendingUp />}
          color="text-purple-400"
        />
        <KpiCard
          title="Registros"
          value={jornadas.length.toString()}
          icon={<Save />}
          color="text-slate-400"
        />
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* IZQUIERDA: FORMULARIO */}
        <div className="lg:col-span-1 bg-dark-800 p-6 rounded-2xl border border-dark-700 h-fit shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <div className="w-1 h-6 bg-brand-green rounded-full"></div>
            Registrar Nueva Jornada
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-dark">Fecha</label>
              <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} className="input-dark" required />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label-dark">KM Inicial</label>
                <input type="number" name="kmInicial" value={formData.kmInicial} onChange={handleChange} className="input-dark" required />
              </div>
              <div>
                <label className="label-dark">KM Final</label>
                <input type="number" name="kmFinal" value={formData.kmFinal} onChange={handleChange} className="input-dark" required />
              </div>
              <div>
                <label className="label-dark">Total Viajes</label>
                <input type="number" name="totalViajes" value={formData.totalViajes} onChange={handleChange} className="input-dark" required />
              </div>
            </div>

            <div>
              <label className="label-dark">Ganancia Global App ($)</label>

              <div className="flex items-center w-full bg-dark-900 border border-dark-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-brand-blue focus-within:border-brand-blue transition-all">

                <div className="pl-3 pr-1 text-slate-500 font-bold select-none">
                  $
                </div>

                <input
                  type="number"
                  name="ingresosBrutos"
                  value={formData.ingresosBrutos}
                  onChange={handleChange}
                  onFocus={(e) => e.target.select()}
                  className="w-full bg-transparent border-none text-green-400 font-bold text-lg p-2 outline-none placeholder-slate-600"
                  required
                />
              </div>
            </div>

            <div className="border-t border-dark-700 my-4 pt-4">
              <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider font-semibold">Egresos Operativos</p>

              <div className="space-y-3">
                <div>
                  <label className="label-dark flex items-center gap-2"><Fuel size={12} /> Gasto Combustible</label>
                  <input type="number" name="gastoCombustible" value={formData.gastoCombustible} onChange={handleChange} className="input-dark text-red-300" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-dark">Arriendo (Opcional)</label>
                    <input type="number" name="gastoArriendo" value={formData.gastoArriendo} onChange={handleChange} className="input-dark text-red-300" />
                  </div>
                  <div>
                    <label className="label-dark">Ahorro Diario</label>
                    <input type="number" name="ahorroOperativo" value={formData.ahorroOperativo} onChange={handleChange} className="input-dark text-blue-300" />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-green hover:bg-emerald-600 text-dark-900 font-bold py-3 rounded-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {loading ? 'Procesando...' : 'Guardar Jornada'}
            </button>
          </form>
        </div>

        {/* DERECHA: TABLA HISTORIAL */}
        <div className="lg:col-span-2">
          <div className="bg-dark-800 rounded-2xl border border-dark-700 overflow-hidden shadow-xl">
            <div className="p-6 border-b border-dark-700 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">Historial Reciente</h2>
              <span className="text-xs text-slate-500 bg-dark-900 px-3 py-1 rounded-full border border-dark-700">
                {jornadas.length} Registros
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-400">
                <thead className="text-xs text-slate-500 uppercase bg-dark-900/50">
                  <tr>
                    <th className="px-6 py-4">Fecha</th>
                    <th className="px-6 py-4 text-center">KM</th>
                    <th className="px-6 py-4 text-right">Ingresos</th>
                    <th className="px-6 py-4 text-right">Egresos</th>
                    <th className="px-6 py-4 text-right text-brand-green">Ganancia</th>
                    <th className="px-6 py-4 text-center">Rentabilidad</th>
                  </tr>
                </thead>
                <tbody>
                  {jornadas.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-slate-600">
                        No hay registros. ¡Comienza a trabajar! 🚕
                      </td>
                    </tr>
                  ) : (
                    jornadas.map((j) => (
                      <tr key={j.id} className="border-b border-dark-700 hover:bg-dark-700/30 transition-colors">
                        <td className="px-6 py-4 font-medium text-white">{j.fecha}</td>
                        <td className="px-6 py-4 text-center">
                          <span className="bg-dark-900 px-2 py-1 rounded text-xs border border-dark-700">{j.kmRecorridos} km</span>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-300">${j.ingresosBrutos.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right text-red-400">-${j.totalEgresos?.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right font-bold text-brand-green">${j.gananciaNeta?.toLocaleString()}</td>
                        <td className="px-6 py-4 text-center">
                          <div className={`text-xs font-bold px-2 py-1 rounded-full inline-block ${(j.rentabilidadPorKm || 0) > 300 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                            }`}>
                            ${j.rentabilidadPorKm}/km
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// Componente pequeño para las tarjetas (UI Helper)
function KpiCard({ title, value, icon, color }: { title: string, value: string, icon: any, color: string }) {
  return (
    <div className="bg-dark-800 p-6 rounded-2xl border border-dark-700 flex items-center justify-between shadow-lg hover:border-slate-600 transition-colors">
      <div>
        <p className="text-sm text-slate-500 mb-1 font-medium uppercase tracking-wide">{title}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-dark-900 ${color} border border-dark-700`}>
        {icon}
      </div>
    </div>
  );
}

export default App;