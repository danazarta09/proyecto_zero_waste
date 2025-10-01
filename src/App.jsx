// App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Link,
} from "react-router-dom";

// Componentes principales
import Navbar from "./pages/Navbar.jsx";
import Footer from "./pages/Footer.jsx";
import Hero from "./pages/Hero.jsx";
import HowItWorks from "./pages/HowItWorks.jsx";
import Benefits from "./pages/Benefits.jsx";
import AppPreview from "./pages/AppPreview.jsx";
import Testimonials from "./pages/Testimonials.jsx";
import CTA from "./pages/CTA.jsx";
import Register from "./pages/Register.jsx";
import LoginApp from "./pages/LoginApp.jsx";
import Admin from "./pages/Admin.jsx";
import VentanaAdmin from "./pages/VentanaAdmin.jsx";
import Conductor from "./pages/Conductor.jsx";
import Ciudadano from "./pages/Ciudadano.jsx";
import VentanaCiudadano from "./pages/VentanaCiudadano.jsx";
import VentanaConductor from "./pages/VentanaConductor.jsx";
import VentanaSelectMap from "./pages/VentanaSelectMap.jsx";
import MapPrincipal from "./pages/MapPrincipal.jsx";
import MapSolicitudes from "./pages/MapSolicitudes.jsx";
import Crud from "./pages/Crud.jsx";

// Menú con links a los mapas
function Menu() {
  const features = [
    { icon: "fas fa-check", text: "Mapa principal", link: "./pages/MapaPrincipal" },
    { icon: "fas fa-check", text: "Mapa de solicitudes", link: "./pages/MapSolicitudes.jsx" },
  ];

  return (
    <div>
      {features.map((feature, index) => (
        <Link
          key={index}
          to={feature.link}
          style={{ textDecoration: "none", color: "inherit", display: "block", margin: "8px 0" }}
        >
          <div>
            <i className={feature.icon}></i> {feature.text}
          </div>
        </Link>
      ))}
    </div>
  );
}

// Layout que controla navbar/footer y rutas
function Layout() {
  const location = useLocation();

  const hideNavbarFooterRoutes = [
    "/login",
    "/register",
    "/admin",
    "/ventana-admin",
    "/crud",
    "/conductor",
    "/ventana-conductor",
    "/ventana-ciudadano",
    "/ciudadano",
    "/map-solicitudes",
    "/MapaPrincipal",
    "/ventana-select-map",
  ];

  const showLayout = !hideNavbarFooterRoutes.includes(location.pathname);

  return (
    <>
      {showLayout && <Navbar />}

      <Routes>
        {/* Landing Page */}
        <Route
          path="/"
          element={
            <>
              <Hero />
              <HowItWorks />
              <Benefits />
              <AppPreview />
              <Testimonials />
              <CTA />
            </>
          }
        />

        {/* Auth */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<LoginApp />} />

        {/* Paneles privados */}
        <Route path="/MapaPrincipal" element={<MapPrincipal />} />
        <Route path="/map-solicitudes" element={<MapSolicitudes />} />

        <Route path="/admin" element={<Admin />} />
        <Route path="/ventana-admin" element={<VentanaAdmin />} />
        <Route path="/conductor" element={<Conductor />} />
        <Route path="/ciudadano" element={<Ciudadano />} />
        <Route path="/ventana-ciudadano" element={<VentanaCiudadano />} />
        <Route path="/ventana-conductor" element={<VentanaConductor />} />
        <Route path="/ventana-select-map" element={<VentanaSelectMap />} />
        <Route path="/crud" element={<Crud />} />
      </Routes>

      {showLayout && <Footer />}
    </>
  );
}

// Componente principal App
export default function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}
