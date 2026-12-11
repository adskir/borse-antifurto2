# MAR LA CRIOLLA — prototipo privato del nuovo sito

Sito statico (HTML/CSS/JS, nessuna build) costruito sul prompt di Mar ("Crear la web de MAR LA CRIOLLA — prototipo privado").
Prende il posto della landing per le campagne; la landing è salvata nel ramo `backup-bozza-2026-12-11`.

- Pagine: `/` (apertura 8 s + sequenza Private / Wedding / World), `/criolla-private/`, `/criolla-wedding/`, `/criolla-world/`, `/chi-sono/`.
- Palette e tipografia dal PDF "DISEÑO Y ESTRUCTURA" (Cormorant Garamond 500, Montserrat; font locali in `assets/fonts`).
- WhatsApp di Mar (+39 344 408 4291) in `assets/js/site.js`; ogni link ha il suo messaggio iniziale (`data-wa`).
- `noindex` (meta + header in `netlify.toml`): prototipo privato, da non collegare a marlacriolla.com.

## Materiali provvisori da sostituire
- Video home: per ora `assets/video/mar-hero-h.mp4` / `mar-hero.mp4` (lezione Criolla Private). Sostituire con
  VIDEO PAGINA PRINCIPAL_Marlacriolla (orizzontale) e VIDEO VERTICAL_MARLACRIOLLA (verticale): attributi `data-video-*` di ogni `.scene` in `index.html`.
  Le scene Wedding e World usano lo stesso video, con la scritta "Video provvisorio".
- Foto Wedding (`assets/img/sposi-800.webp`): verificare provenienza e permesso, o sostituire con una coppia reale di Mar.
- Testimonianze video: confermare il permesso delle persone prima di qualsiasi pubblicazione.
