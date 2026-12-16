import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LayoutProtegido from './layouts/LayoutProtegido.jsx'
import AuthLayout from './layouts/AuthLayout.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import Conversaciones from './pages/Conversaciones.jsx'
import IniciarSesion from './pages/IniciarSesion.jsx'
import Usuarios from './pages/Usuarios.jsx'
import Eliminaciones from './pages/Eliminaciones.jsx'
import RoleProtectedRoute from './components/RoleProtectedRoute.jsx'
import InicioPanel from './components/InicioPanel.jsx'
import { UsuariosProvider } from './context/UsuariosProvider.jsx'
import Indicadores from './pages/Indicadores.jsx'
import { IndicadoresProvider } from './context/IndicadoresProvider.jsx'
import ReporteAtencion from './pages/ReporteAtencion.jsx'
import { ReporteAtencionProvider } from './context/ReporteAtencionProvider.jsx'
import FlujoBot from './pages/FlujoBot.jsx'
import { FlujoBotProvider } from './context/FlujoBotProvider.jsx'
import AvisoPrivacidad from './pages/AvisoPrivacidad.jsx'
import Incapacidades from './pages/Incapacidades.jsx'
import ConfiguracionConstancias from './pages/ConfiguracionConstancias.jsx'
import { ConstanciasProvider } from './context/ConstanciasProvider.jsx'

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="/aviso-privacidad" element={<AvisoPrivacidad />} />
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<IniciarSesion />} />
                    </Route>
                    <Route path="/panel" element={<LayoutProtegido />}>
                        <Route index element={<InicioPanel />} />
                        <Route path="incapacidades" element={<Incapacidades />} />
                        <Route
                            path="configuracion-constancias"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin']}>
                                    <ConstanciasProvider>
                                        <ConfiguracionConstancias />
                                    </ConstanciasProvider>
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="flujo-bot"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin']}>
                                    <FlujoBotProvider>
                                        <FlujoBot />
                                    </FlujoBotProvider>
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="indicadores"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin', 'reclutador']}>
                                    <IndicadoresProvider>
                                        <Indicadores />
                                    </IndicadoresProvider>
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="indicadores/reporte-atencion"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin', 'reclutador']}>
                                    <ReporteAtencionProvider>
                                        <ReporteAtencion />
                                    </ReporteAtencionProvider>
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="conversaciones/:id?"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin', 'reclutador']}>
                                    <Conversaciones />
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="eliminaciones"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin', 'programador']}>
                                    <Eliminaciones />
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="usuarios"
                            element={
                                <RoleProtectedRoute allowedRoles={['admin']}>
                                    <UsuariosProvider>
                                        <Usuarios />
                                    </UsuariosProvider>
                                </RoleProtectedRoute>
                            }
                        />
                    </Route>
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
