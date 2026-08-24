# Video ambiental

La Home está diseñada con "slots" de video que son **mejoras progresivas**: hasta que
exista el archivo, se muestra la foto real (el `poster`) con su drift ken-burns y el
parallax. En cuanto dejás un `.mp4` acá, la sección cobra movimiento sin tocar código.

## Archivos que la Home busca

| Archivo                     | Dónde se usa                         | Qué mostrar (loop 8-20s, sin audio)                          |
| --------------------------- | ------------------------------------ | ------------------------------------------------------------ |
| `hero.mp4`                  | Fondo del hero                       | Hileras de viñedo / Andes al atardecer. Drone lento o fijo.  |
| `concierge.mp4`             | Fondo de "Travel Concierge"          | Copa que se sirve, mesa tendida, barrica o cava.             |
| `fullDayWine.mp4`           | Tarjeta destacada "Día Completo"     | Bodega, cata, viñedo con los Andes de fondo.                 |

Opcional: agregá también la variante `.webm` (mismo nombre) para peso menor; el
componente la prioriza sobre el `.mp4`.

## Recomendaciones técnicas

- **Formato:** MP4 (H.264) para compatibilidad, WebM (VP9/AV1) opcional para peso.
- **Peso:** apuntá a < 3-4 MB por loop. Recortá a 1280-1600px de ancho, 24-30fps.
- **Sin audio:** los videos van muteados en loop; quitá la pista para ahorrar bytes.
- **Encuadre:** que "funcione" recortado (object-cover); dejá aire en el centro.

## De dónde sacar clips con licencia libre (temporal, a reemplazar por footage propio)

- **Pexels Videos** — https://www.pexels.com/videos/ (licencia libre, sin atribución).
  Buscá: `vineyard mendoza`, `wine pouring`, `wine cellar`, `andes mountains road`.
- **Coverr** — https://coverr.co/ (licencia libre). Buscá: `vineyard`, `wine`, `winery`.
- **Mixkit** — https://mixkit.co/free-stock-video/ Buscá: `vineyard`, `wine glass`.

> Validá cada clip: que se vea Mendoza/Cuyo (Andes secos, viñedo de altura) y no otro
> destino. Las fotos actuales tienen marca de agua de terceros y también conviene
> reemplazarlas por material propio con derechos.

## Comprimir un clip descargado (con ffmpeg)

```bash
ffmpeg -i entrada.mp4 -vf "scale=1600:-2,fps=30" -an -c:v libx264 -crf 26 -preset slow -movflags +faststart hero.mp4
# WebM opcional (más liviano):
ffmpeg -i entrada.mp4 -vf "scale=1600:-2,fps=30" -an -c:v libvpx-vp9 -crf 34 -b:v 0 hero.webm
```
