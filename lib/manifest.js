/* MINT Medellín — manifiesto de marca y datos editables.
   Cambia aquí los valores y se reflejan donde el sitio los use vía JS.
   Los textos que ya están escritos en el HTML se editan directamente en cada .html */
window.__BRAND__ = {
  name: "MINT",
  legal: "MINT Medellín",
  claim: "Diecisiete apartamentos sobre El Poblado",
  opening: "2026",

  contact: {
    person: "Benjamin Rose",
    role: "General Partner",
    email: "Benjamin.Rose@mintmedellin.com",
    phone: "+57 304 460 1444",
    phoneRaw: "573044601444",
    whatsappText: "Hola MINT, quiero información sobre los apartamentos y disponibilidad."
  },

  location: {
    area: "El Tesoro",
    district: "El Poblado",
    city: "Medellín",
    country: "Colombia",
    // Coordenada aproximada de El Tesoro — ajustar a la dirección exacta del proyecto.
    lat: 6.1975,
    lng: -75.5575
  },

  colors: {
    bg: "#0B0D0F",
    ink: "#F2F4EF",
    accent: "#5BD9A9",
    accent2: "#2E8F6E"
  },

  // Datos marcados como PLACEHOLDER: confirmar con el cliente antes de publicar.
  units: [
    { id: "dos",   name: "Dos",        beds: 2, guests: "4–6",   area: 96,  placeholder: ["area", "guests"] },
    { id: "tres",  name: "Tres",       beds: 3, guests: "6–8",   area: 128, placeholder: ["area", "guests"] },
    { id: "cuatro",name: "Cuatro",     beds: 4, guests: "8–10",  area: 168, placeholder: ["area", "guests"] },
    { id: "cinco", name: "Penthouse",  beds: 5, guests: "10–12", area: 215, placeholder: ["area", "guests"] }
  ]
};
