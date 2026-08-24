# Caro Travel — Estrategia, Benchmarking y Arquitectura

Investigación realizada el 2026-07-20 sobre fuentes públicas.

---

## 1. Benchmarking competitivo

### Nivel 1 — Mendoza

| Empresa | Posicionamiento | Idiomas | Precios | CTA principal | Prueba social |
|---|---|---|---|---|---|
| [Vistalba Wine Tours](https://themendozawinetours.com/) | "Wine Tours Designed Around You" | **Solo EN** | Desde $120 USD | "Start Planning" → WhatsApp | 5.0 TripAdvisor, 147 reseñas, 11+ años, 45 bodegas socias |
| [Trout & Wine](https://troutandwine.com/en/) | "Taste, Breathe, Feel Mendoza" | EN / PT / ES | $200–$480 USD | "BOOK NOW" → motor de reservas | 15+ testimonios, guías nombrados |
| [Ampora](https://www.mendozawinetours.com/) | Grupos chicos de 7 | Solo EN | No publica | "Check availability" | 6 testimonios, sin rating |
| [Peter Wine Tours](https://peterwinetours.com/) | 20+ años, privado | Solo EN | No publica | Contacto | 5/5 TripAdvisor |
| [Discovery Wine](https://www.discoverywinemendoza.com/en/) | Chofer privado + bodegas boutique | EN / ES | No publica | Contacto | 5★, 126 reseñas |

### Conclusiones del benchmarking

**1. Nadie se posiciona como DMC.** Los cinco venden *tours de bodegas*. Ninguno vende planificación integral del viaje (hotel + restaurantes + itinerario + traslados). El brief identificó correctamente el espacio: es real y está vacío.

**2. El mercado doméstico está desatendido.** Vistalba, Ampora y Peter son **English-only**. La audiencia #1 de Caro Travel —Buenos Aires— hoy recibe atención en inglés de los líderes. Un sitio con castellano rioplatense nativo compite en un espacio con mucha menos presión.

**3. WhatsApp ya es el canal ganador.** El líder (Vistalba) usa WhatsApp como CTA primario con el copy "Start Planning" —no "Book now"—. Eso valida la tesis del brief y sugiere que el verbo correcto es *planificar*, no *reservar*: baja el compromiso percibido y abre conversación.

**4. Precios: la mayoría los publica.** Rango de mercado $120–$480 USD por persona. Caro Travel hoy no publica ninguno.

> **Recomendación abierta:** publicar un ancla "desde USD X" por experiencia. No publicar precio filtra menos leads pero atrae más no calificados, y obliga al usuario a un paso extra justo en el momento de mayor intención. Es la decisión de CRO más importante pendiente y **necesita tu input** — no inventé cifras.

**5. Ventaja de prueba social.** 85 reseñas con 5.0 sin una sola por debajo es más fuerte que el 4.9 de la mayoría. Está desaprovechado en el sitio actual.

### Niveles 2 y 3 — referencias

Napa (Cultured Vine, Napa Native) y los DMC de Toscana/Douro sí usan el lenguaje de *destination management*: "we design the stay", no "we drive you". La estructura que repiten —Experiencias → Concierge → Accesos VIP— es la que se adoptó en la IA de este proyecto.

---

## 2. Posicionamiento adoptado

> **La mayoría te lleva. Nosotros te lo armamos.**

Cuatro pilares en el sitio: curaduría sin comisiones · siempre privado · chofer-guía bilingüe · el viaje completo.

## 3. Estrategia de copy por mercado

No hay traducción literal. Cada mercado tiene un ángulo distinto:

| Mercado | Ansiedad principal | Ángulo | H1 |
|---|---|---|---|
| **Buenos Aires (ES)** | Perder el finde organizando | Escape sin fricción, voseo | "Tu viaje a Mendoza, resuelto de principio a fin" |
| **EE.UU. (EN)** | Idioma, seguridad, manejar tomado | Profesionalismo y control | "Mendoza, planned end to end" |
| **Brasil (PT)** | Autenticidad vs. turístico | Experiencia real, calidez | "Sua viagem a Mendoza, do início ao fim" |

## 4. Arquitectura de información y URLs

Slugs traducidos por idioma — la keyword en la URL solo puntúa si está en el idioma de la búsqueda.

| Ruta | ES (raíz) | EN | PT |
|---|---|---|---|
| Home | `/` | `/en` | `/pt` |
| Experiencias | `/experiencias` | `/en/experiences` | `/pt/experiencias` |
| Concierge | `/travel-concierge` | `/en/travel-concierge` | `/pt/travel-concierge` |
| Contacto | `/contacto` | `/en/contact` | `/pt/contato` |

**Landings de keyword** (rutas reservadas en `src/data/paths.ts`, páginas pendientes):
`/chofer-privado-mendoza` · `/en/private-driver-mendoza` · `/en/wine-tours-mendoza` · `/traslado-aeropuerto-mendoza` y equivalentes PT.

`x-default` apunta a español: el dominio es `.com.ar` y el mercado más grande es doméstico.

## 5. Decisiones técnicas de SEO

**Prerenderizado, no SPA.** Un SPA de Vite entrega un `<div>` vacío al crawler. Se usa `vite-react-ssg`: cada ruta emite HTML completo. Verificado — las 12 páginas contienen H1, copy y JSON-LD en el HTML servido.

**Sin `aggregateRating` en el schema.** Decisión deliberada y contraintuitiva: las 85 reseñas están en Google Business Profile, y marcar reseñas de terceros como `aggregateRating` propio viola las políticas de datos estructurados de Google — es causa frecuente de acción manual contra negocios locales. Esas estrellas ya aparecen vía el Business Profile. Se muestran en la página como copy de confianza (permitido) y se omiten del grafo. Si en el futuro se recolectan reseñas propias en el sitio, el nodo pasa a ser legítimo.

**Schema implementado:** `TravelAgency` + `LocalBusiness`, `WebSite`, `FAQPage`, `BreadcrumbList`, `TouristTrip`.

---

## 6. Pendientes que requieren tu decisión

1. **Precios** — publicar ancla "desde" o no. Ver punto 4 del benchmarking.
2. **Datos de negocio faltantes** — dirección, horarios, legajo EVT, coordenadas. Están como `null` en `src/data/site.ts` y bloquean el `LocalBusiness` completo. **No se inventaron.**
3. **URL del Google Business Profile** — para deep-link de reseñas.
4. **Fotografía** — el sitio referencia `/img/*.jpg` que aún no existen. Es el mayor riesgo de calidad: un sitio premium con fotos genéricas de stock pierde toda la ventaja.
5. **Endpoint del formulario** — hoy `POST /api/contact` no existe. WhatsApp es la vía funcional.
