/**
 * Destinos del menú principal (escritorio y móvil).
 *
 * Son rutas canónicas del build multipágina y deben coincidir exactamente con
 * el valor que cada página entrega a <Header currentPath>: `/`, `/servicios/`,
 * `/proyectos/` y `/Nosotros/`. No normalizar caja ni barra final aquí.
 */
export const navigationItems = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/servicios/" },
  { label: "Proyectos", href: "/proyectos/" },
  { label: "Nosotros", href: "/Nosotros/" },
];
