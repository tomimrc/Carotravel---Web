/**
 * ⚠️ PLACEHOLDER reviews — sample data to render the layout ONLY.
 *
 * These are NOT real Google reviews. Replace `REVIEWS` with the real ones from
 * Caro Travel's Google Business Profile (or wire a live source) BEFORE going to
 * production — publishing invented reviews as genuine is deceptive and, for
 * third-party reviews, against Google's structured-data policies. That is also
 * why no `aggregateRating` schema is emitted for these (see docs/ESTRATEGIA.md).
 *
 * Kept language-mixed on purpose: a Mendoza business serving Buenos Aires, the US
 * and Brazil gets reviews in es / en / pt, and Google shows them in the original
 * language regardless of UI locale.
 */
export interface Review {
  name: string;
  /** Avatar initial (Google shows this when the reviewer has no photo). */
  initial: string;
  /** Avatar background colour. */
  color: string;
  rating: number;
  /** Relative date, in the review's own language. */
  when: string;
  /** e.g. "Local Guide · 42 reseñas" — optional. */
  meta?: string;
  text: string;
}

export const REVIEWS: Review[] = [
  {
    name: 'Martín Etchegoyen',
    initial: 'M',
    color: '#1a73e8',
    rating: 5,
    when: 'hace 3 semanas',
    meta: 'Local Guide · 42 reseñas',
    text: 'Contratamos el día completo de bodegas y fue impecable. Nos armaron un itinerario por Valle de Uco que no hubiéramos podido hacer solos. El chofer, un genio: puntual y con data de cada bodega. Volvemos seguro.',
  },
  {
    name: 'Rachel Whitmore',
    initial: 'R',
    color: '#e37400',
    rating: 5,
    when: 'a month ago',
    meta: '8 reviews',
    text: 'Booked a private driver for three days and it was the best decision of the whole trip. They handled every reservation, spoke perfect English, and knew exactly which wineries were worth it. Truly door to door.',
  },
  {
    name: 'Camila Andrade',
    initial: 'C',
    color: '#34a853',
    rating: 5,
    when: 'há 2 meses',
    meta: 'Local Guide · 17 avaliações',
    text: 'Viagem perfeita! Nos buscaram no aeroporto e organizaram tudo: hotel, vinícolas e um almoço com vista para os Andes. Atendimento em português, super atenciosos do início ao fim.',
  },
  {
    name: 'Sofía Bengochea',
    initial: 'S',
    color: '#d93025',
    rating: 5,
    when: 'hace 1 mes',
    meta: '23 reseñas',
    text: 'Nos organizaron el finde entero sin que tengamos que pensar en nada. Consiguieron reservas que por nuestra cuenta eran imposibles. Trato de primera y todo por escrito antes de confirmar.',
  },
  {
    name: 'David Ellison',
    initial: 'D',
    color: '#9334e6',
    rating: 5,
    when: '2 weeks ago',
    meta: 'Local Guide · 55 reviews',
    text: 'From the airport pickup to the last tasting, everything was seamless. Private, unhurried and genuinely personal. The Aconcagua day was unforgettable. Cannot recommend them enough.',
  },
  {
    name: 'Rodrigo Menezes',
    initial: 'R',
    color: '#12857c',
    rating: 5,
    when: 'há 3 semanas',
    meta: '6 avaliações',
    text: 'Profissionais de verdade. Montaram um roteiro sob medida, motorista pontual e simpático, e cada detalhe pensado. Recomendo de olhos fechados para quem quer conhecer Mendoza sem stress.',
  },
];
