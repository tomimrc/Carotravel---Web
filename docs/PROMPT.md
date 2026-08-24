# Rol

Actúa como Senior Creative Frontend Engineer, Interaction Designer y Motion Engineer especializado en experiencias web premium de nivel Awwwards.

Tienes experiencia avanzada con:

* React
* GSAP
* ScrollTrigger
* SplitText
* Lenis
* CSS masking
* clip-path
* parallax
* scroll storytelling
* interaction design
* responsive motion
* web performance
* accessibility

## Contexto

Debes mejorar la interfaz existente de Caro Travel.

No debes reconstruir ciegamente la aplicación ni alterar funcionalidades existentes que no sean necesarias.

El objetivo visual es alcanzar una sensación premium, cinematográfica y editorial similar al nivel de interacción que puede encontrarse en sitios como Vita Travel y Fitzroy Travel, pero SIN copiar su branding, composición exacta, código, contenidos ni identidad.

La referencia debe utilizarse exclusivamente para entender:

* calidad de motion;
* profundidad visual;
* ritmo;
* scroll storytelling;
* typography reveals;
* image reveals;
* parallax;
* layering;
* foreground occlusion;
* interacción entre fotografía y tipografía.

El sistema debe continuar siendo claramente Caro Travel y estar inspirado en Mendoza, wine country, la Cordillera de los Andes, experiencias gastronómicas y private travel.

---

# Objetivo principal

Crear un Motion System reutilizable para toda la web y posteriormente aplicarlo a las secciones principales.

El resultado NO debe sentirse como una página a la que posteriormente se le agregaron animaciones.

Layout, fotografía, tipografía y movimiento deben funcionar como un único sistema.

---

# Stack obligatorio

Utilizar:

* React existente
* GSAP
* @gsap/react
* ScrollTrigger
* SplitText
* Lenis
* CSS
* mask-image cuando corresponda
* clip-path cuando corresponda

No introducir Three.js ni WebGL salvo que exista un requerimiento visual imposible de resolver razonablemente con el stack anterior.

No sustituir los timelines complejos de GSAP por una solución menos adecuada.

---

# FASE 1 — Auditoría

Antes de modificar código:

1. Inspeccionar la arquitectura actual del frontend.
2. Localizar:

   * layout principal;
   * router;
   * hero;
   * navbar;
   * secciones de home;
   * footer;
   * sistema CSS;
   * breakpoints;
   * assets existentes.
3. Detectar cualquier librería de animación ya instalada.
4. Detectar listeners de scroll existentes.
5. Detectar posibles conflictos con smooth scrolling.
6. Determinar qué componentes deben mantenerse.
7. No eliminar funcionalidades existentes.

Documentar brevemente los cambios previstos antes de ejecutarlos.

---

# FASE 2 — Motion Infrastructure

Crear una infraestructura centralizada de motion.

Estructura orientativa:

src/
motion/
gsap.*
motion.config.*
SmoothScroll.*
useReducedMotion.*
utils.*

components/
motion/
RevealText.*
RevealImage.*
ParallaxImage.*
DepthScene.*
ScrollStory.*

No duplicar lógica GSAP innecesariamente entre componentes.

Todos los timelines React deben tener cleanup correcto.

Preferir useGSAP() y scopes.

---

# FASE 3 — Smooth Scroll

Integrar Lenis globalmente.

Debe existir UNA sola instancia.

Sincronizar Lenis con:

ScrollTrigger.update

y con:

gsap.ticker

No crear instancias Lenis independientes por sección.

No implementar scroll hijacking agresivo.

En dispositivos touch/mobile simplificar la experiencia cuando sea conveniente.

---

# FASE 4 — Motion Tokens

Crear configuración común para:

duration:

* micro
* fast
* normal
* slow
* cinematic

easing:

* standard
* premium
* soft
* scroll

distancias:

* text reveal
* section reveal
* parallax
* image scale

El motion debe sentirse coherente en toda la aplicación.

Evitar que cada componente invente sus propios valores arbitrariamente.

---

# FASE 5 — Layered Depth Typography

Construir un componente reutilizable:

DepthScene

Debe aceptar al menos:

* background image
* foreground transparent image
* heading
* eyebrow
* description
* CTA
* optional overlay
* configurable parallax strength

Arquitectura visual:

z1 background
z2 typography
z3 transparent foreground subject
z4 UI

El foreground debe ocluir físicamente determinadas partes de la tipografía para generar sensación tridimensional.

El resultado se conoce conceptualmente como:

Layered Depth Typography
Foreground Occlusion
Text Behind Subject

No utilizar máscaras cuando una simple composición de z-index resuelva correctamente el efecto.

Agregar soporte opcional para una segunda copia del heading y mask-image solamente cuando se necesite que distintas partes del texto aparezcan simultáneamente delante y detrás del foreground.

---

# FASE 6 — Hero

Aplicar DepthScene al hero.

El hero debe ocupar aproximadamente 100svh.

Debe sentirse cinematográfico pero no lento.

Construir una intro timeline.

Secuencia aproximada:

1. background scale/reveal;
2. foreground reveal;
3. main heading reveal;
4. eyebrow;
5. description;
6. CTA;
7. navigation.

No utilizar únicamente fades.

Utilizar cambios de posición, masking y scale extremadamente controlados.

---

# FASE 7 — Hero Scroll Motion

Crear un timeline ScrollTrigger.

Mientras el usuario abandona el hero:

background:

* movimiento vertical lento;
* pequeña transformación de escala.

heading:

* velocidad ligeramente distinta;
* desplazamiento vertical.

foreground:

* movimiento más pronunciado que el background.

UI:

* desplazamiento y fade progresivo.

La diferencia de velocidades debe crear profundidad.

Utilizar scrub.

No exagerar desplazamientos.

---

# FASE 8 — Pointer Parallax

Solo desktop y dispositivos apropiados.

Implementar interacción de pointer extremadamente sutil.

Objetivo aproximado:

background ±2px
typography ±4px
foreground ±8px

Utilizar técnicas eficientes como gsap.quickTo cuando corresponda.

La interacción no debe llamar la atención sobre sí misma.

Debe aumentar la percepción de profundidad.

Desactivarla en mobile.

---

# FASE 9 — RevealText

Crear componente reutilizable basado en SplitText.

Soportar:

* lines
* words
* opcionalmente chars

Default para headings:

type lines
mask lines

Utilizar autoSplit cuando el layout pueda variar por:

* responsive;
* font loading;
* resize.

No dividir texto por caracteres innecesariamente.

Mantener accesibilidad y semántica.

---

# FASE 10 — RevealImage

Crear componente reusable.

Patrón:

container:
overflow clip

image:
scale inicial aproximadamente 1.06–1.10

al aparecer:
scale → 1

Opcionalmente animar una máscara o clip-path.

No aplicar el mismo reveal exactamente a todas las imágenes.

Mantener consistencia sin monotonía.

---

# FASE 11 — ParallaxImage

Crear componente reusable.

El parallax debe estar conectado a ScrollTrigger.

Usar transform y no propiedades que provoquen layout continuo.

Mantener rangos pequeños.

Mobile debe utilizar intensidad menor o quedar desactivado cuando beneficie UX/performance.

---

# FASE 12 — Scroll Storytelling

Construir una sección editorial para experiencias.

Contenido conceptual:

Wine Country
The Andes
Gastronomy
Private Journeys

Crear un contenedor largo con una escena interna pinned.

Mientras avanza el scroll:

* fondo cambia;
* ghost title cambia;
* timeline progresa;
* contenido cambia;
* fotografía responde;
* card se desplaza entre posiciones.

Si ya existe una sección equivalente, adaptar el diseño actual en vez de duplicarla.

No animar directamente el nodo que ScrollTrigger está utilizando como pinned container; animar sus elementos internos.

---

# FASE 13 — Diagonal Card Journey

Para ScrollStory implementar la transición de card mediante trayectoria diagonal/curva.

Conceptualmente:

top-left
→ centro
→ bottom-right

Luego:

bottom-right
→ centro
→ bottom-left

La trayectoria no debe sentirse completamente lineal.

Puede utilizar:

* MotionPathPlugin;
* curvas Bézier;
* interpolación equivalente.

El contenido de la card debe transicionar coordinadamente con el movimiento.

No hacer simplemente teleport entre posiciones.

---

# FASE 14 — Navigation Motion

Mejorar navbar.

Hero:

* transparente;
* minimalista.

Después de comenzar scroll:

* transición controlada de fondo;
* posible backdrop blur moderado;
* reducción muy pequeña de dimensiones si visualmente funciona.

Evitar header excesivamente flotante o llamativo.

---

# FASE 15 — Microinteractions

Crear comportamiento consistente para:

links:

* underline/reveal;
* arrow movement;

buttons:

* feedback de hover;
* desplazamiento interno sutil;

images/cards:

* scale mínimo;
* text shift sutil.

Opcionalmente crear MagneticButton.

Magnetismo máximo recomendado:
muy bajo.

No convertir cada botón en una demostración de animación.

---

# FASE 16 — Footer

Construir un segundo DepthScene.

El footer debe cerrar narrativamente la página y reflejar el lenguaje del hero.

Utilizar:

* fotografía de Mendoza;
* montaña, viñedo u otro elemento foreground;
* tipografía gigantesca;
* foreground occlusion;
* CTA final.

Conceptualmente:

MENDOZA

con partes de las letras ocultas por el paisaje.

El footer debe ser uno de los dos principales momentos visuales del sitio junto al hero.

---

# FASE 17 — Responsive Motion

Crear estrategias separadas.

Desktop:

* full depth;
* parallax;
* pinned storytelling;
* pointer movement.

Tablet:

* reducir intensidad.

Mobile:

* eliminar pointer parallax;
* reducir amplitudes;
* reducir duración del pin;
* mantener text/image reveals;
* mantener jerarquía visual;
* preservar legibilidad.

No intentar reproducir desktop pixel por pixel.

---

# FASE 18 — Reduced Motion

Respetar:

prefers-reduced-motion: reduce

Cuando esté activo:

* eliminar smooth scrolling no esencial;
* eliminar parallax;
* eliminar grandes desplazamientos;
* eliminar escalados significativos;
* evitar pinned storytelling que dificulte navegación.

Mantener contenido completamente accesible.

La web debe continuar funcionando perfectamente.

---

# FASE 19 — Performance

Optimizar específicamente motion.

Priorizar animación de:

* transform;
* opacity.

Utilizar clip-path/masks cuando realmente sean necesarios.

Evitar animar durante scroll:

* width;
* height;
* top;
* left;
* grandes blur filters;
* propiedades que provoquen layout frecuente.

No abusar de will-change.

No crear listeners scroll independientes si ScrollTrigger puede resolverlo.

No ejecutar cálculos caros en cada frame.

---

# FASE 20 — Assets

Revisar imágenes.

Para escenas DepthScene necesitamos conceptualmente:

background:
fotografía completa.

foreground:
recorte transparente del objeto que debe ocluir el texto.

Usar formatos eficientes.

Preferir WebP/AVIF según necesidades.

Para transparencias donde compatibilidad y calidad sean adecuadas utilizar WebP alpha.

No entregar PNGs gigantes sin optimización.

Reservar dimensiones/aspect ratios para evitar layout shifts.

No lazy-loadear recursos críticos del hero si perjudica el LCP.

Lazy-loadear contenido fotográfico no crítico debajo del fold.

---

# FASE 21 — Font Loading

Las animaciones dependientes de medidas tipográficas no deben romperse cuando termina de cargar una fuente.

Usar:

SplitText autoSplit

o esperar document.fonts.ready cuando sea necesario.

Evitar que líneas inicialmente calculadas cambien después de comenzar la animación.

---

# FASE 22 — Cleanup

Cada:

* GSAP timeline;
* ScrollTrigger;
* listener;
* Lenis integration;
* SplitText instance

debe limpiarse correctamente cuando corresponda.

Especialmente importante bajo React Strict Mode y navegación entre rutas.

No dejar ScrollTriggers huérfanos.

---

# FASE 23 — QA

Probar al menos:

Desktop:
1920
1440
1366

Tablet

Mobile:
iPhone-like viewport
Android-like viewport

Probar:

* resize;
* reload en mitad de página;
* navegación;
* back;
* orientación mobile;
* fonts lentas;
* imágenes lentas;
* prefers-reduced-motion.

Verificar ausencia de:

* horizontal scroll inesperado;
* flicker;
* elementos posicionados incorrectamente;
* flash antes de GSAP;
* ScrollTrigger incorrectamente calculado;
* foreground desalineado;
* contenido inaccesible.

---

# Criterios de diseño

El resultado debe sentirse:

* premium;
* editorial;
* cinematográfico;
* tranquilo;
* sofisticado;
* inmersivo.

NO debe sentirse:

* gimmicky;
* futurista;
* gaming;
* excesivamente tecnológico;
* sobreanimado;
* como una plantilla genérica.

La fotografía y la tipografía son protagonistas.

El motion debe acompañarlas.

---

# Restricción fundamental

No animar todo.

Usar aproximadamente este criterio conceptual:

60–70% contenido tranquilo.

20–30% reveals/microinteractions.

5–10% momentos visuales protagonistas.

Hero, ScrollStory y Footer pueden ser protagonistas.

---

# Prohibiciones

NO copiar código de Vita Travel o Fitzroy.

NO copiar branding.

NO copiar textos.

NO introducir WebGL sin necesidad.

NO introducir Three.js sin necesidad.

NO usar scroll hijacking agresivo.

NO abusar de blur.

NO usar animaciones bounce.

NO usar animaciones elásticas salvo caso extremadamente justificado.

NO utilizar un fade-up idéntico para absolutamente todo.

NO degradar performance.

NO degradar accesibilidad.

NO romper funcionalidades existentes.

---

# Definition of Done

El trabajo se considera completo cuando:

1. Existe Motion System centralizado.
2. Lenis está integrado correctamente.
3. GSAP tiene cleanup correcto.
4. Hero utiliza Layered Depth Typography.
5. Foreground ocluye correctamente el heading.
6. Hero tiene parallax de profundidad.
7. Existe RevealText reusable.
8. Existe RevealImage reusable.
9. Existe ParallaxImage reusable.
10. Existe ScrollStory.
11. Existe footer DepthScene.
12. Desktop motion funciona fluidamente.
13. Mobile tiene motion adaptado.
14. Reduced Motion funciona.
15. No existen memory leaks evidentes.
16. No existen ScrollTriggers huérfanos.
17. No existe horizontal overflow accidental.
18. Assets están optimizados.
19. Layout no depende de la animación para ser usable.
20. El resultado se siente como un sistema coherente y no como un conjunto de efectos aislados.

---

# Proceso de ejecución

Trabaja fase por fase.

Primero inspecciona.

Después implementa infraestructura.

Luego primitives de motion.

Luego Hero.

Después ScrollStory.

Después resto de secciones.

Finalmente footer, responsive, accessibility, performance y QA.

No realices un rediseño masivo e indiscriminado.

Preserva la arquitectura y funcionalidades existentes siempre que sea razonable.

Si durante la inspección descubres que alguna decisión de esta especificación entra en conflicto con la arquitectura real, adapta la implementación manteniendo la intención visual y documenta brevemente la razón.
