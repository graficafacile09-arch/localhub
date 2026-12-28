begin;

-- ═══════════════════════════════════════════════════════════════════════════
-- Prodotti delle filiere locali dei Comuni SNAI Pollino – Alto Tirreno
--
-- Completa il catalogo con le produzioni locali dei 18 Comuni dell'Area SNAI:
-- castagne e farina di castagne, noci, olive nere in salamoia, fichi secchi,
-- carne di capretto, formaggi caprini di montagna e Vino Verbicaro DOC.
-- Immagini prese dalle foto reali già presenti in public/filiere e public/territorio.
-- Nessun prezzo, nessun testo dimostrativo, nessuna azienda privata inventata.
-- Idempotente: upsert per slug. Nessun DELETE.
-- ═══════════════════════════════════════════════════════════════════════════

insert into public.prodotti (
  slug, negozio_id, nome, descrizione, descrizione_completa, categoria, sottocategoria,
  prezzo, attivo, disponibile, quantita_disponibile, immagine, immagine_principale,
  alt_text_immagine, origine_pubblicazione, prodotto_tipico, ha_varianti, created_at, updated_at
)
values
  (
    'castagne-del-pollino',
    '20000000-0000-4000-8000-000000000001',
    'Castagne del Pollino',
    'Castagne raccolte nei castagneti del Parco Nazionale del Pollino, dolci e adatte alla tavola o alla farina.',
    'Nei boschi del Pollino la castanicoltura è una coltura antica: le castagne si raccolgono in autunno e si consumano fresche, lessate o essiccate per ricavarne la farina. Sono un alimento semplice e tradizionale delle comunità di montagna.',
    'Alimentari', 'Frutta secca', 0, true, true, 1,
    '/filiere/castagne-marroni.jpg', '/filiere/castagne-marroni.jpg',
    'Castagne del Pollino', 'manuale', true, false, now(), now()
  ),
  (
    'farina-di-castagne-del-pollino',
    '20000000-0000-4000-8000-000000000001',
    'Farina di castagne del Pollino',
    'Farina dolce ricavata dall''essiccazione e dalla macinatura delle castagne del Pollino.',
    'La farina di castagne nasce dalle castagne fatte essiccare lentamente e poi macinate. È un ingrediente tradizionale della montagna calabrese, usato per pane, dolci e polente, senza glutine e con un sapore naturalmente dolce.',
    'Alimentari', 'Farine', 0, true, true, 1,
    '/filiere/castagne-marroni.jpg', '/filiere/castagne-marroni.jpg',
    'Farina di castagne del Pollino', 'manuale', true, false, now(), now()
  ),
  (
    'noci-del-pollino',
    '20000000-0000-4000-8000-000000000003',
    'Noci del Pollino',
    'Noci raccolte nei nocieti del Pollino, con guscio sottile e sapore intenso.',
    'I nocieti accompagnano da generazioni i terrazzamenti e i boschi del Pollino. Le noci si raccolgono in autunno e si conservano per l''inverno, da consumare al naturale o per preparare dolci e conserve tradizionali.',
    'Alimentari', 'Frutta secca', 0, true, true, 1,
    '/filiere/home-ortofrutta.jpg', '/filiere/home-ortofrutta.jpg',
    'Noci del Pollino', 'manuale', true, false, now(), now()
  ),
  (
    'olive-nere-in-salamoia-alto-tirreno',
    '20000000-0000-4000-8000-000000000003',
    'Olive nere in salamoia dell''Alto Tirreno',
    'Olive nere degli oliveti terrazzati dell''Alto Tirreno, conservate in salamoia.',
    'Sulle terrazze dell''Alto Tirreno gli olivi danno olive da mensa che si raccolgono a maturazione e si conservano in salamoia, con acqua, sale e aromi naturali. Sono un antipasto tipico dei paesi tra il Pollino e il mare.',
    'Conserve', 'Olive', 0, true, true, 1,
    '/territorio/buonvicino.webp', '/territorio/buonvicino.webp',
    'Olive nere in salamoia dell''Alto Tirreno', 'manuale', true, false, now(), now()
  ),
  (
    'fichi-secchi-del-pollino',
    '20000000-0000-4000-8000-000000000002',
    'Fichi secchi del Pollino',
    'Fichi essiccati al sole nei paesi del Pollino, naturalmente dolci.',
    'Nei terrazzamenti del Pollino i fichi maturano tra l''estate e l''autunno e si essiccano al sole, come si fa da generazioni. I fichi secchi si gustano da soli o accompagnano dolci e formaggi.',
    'Alimentari', 'Frutta secca', 0, true, true, 1,
    '/filiere/fichi.webp', '/filiere/fichi.webp',
    'Fichi secchi del Pollino', 'manuale', true, false, now(), now()
  ),
  (
    'carne-di-capretto-di-montagna',
    '20000000-0000-4000-8000-000000000001',
    'Carne di capretto di montagna',
    'Carne di capretto allevato nei pascoli del Pollino, protagonista delle feste di paese.',
    'Nei pascoli del Pollino capre e pecore trovano erbe aromatiche e foraggio di montagna. La carne di capretto si prepara tradizionalmente arrosto o in umido nelle feste di paese, secondo ricette tramandate in famiglia.',
    'Alimentari', 'Carni', 0, true, true, 1,
    '/filiere/home-salumi.jpg', '/filiere/home-salumi.jpg',
    'Carne di capretto di montagna', 'manuale', true, false, now(), now()
  ),
  (
    'formaggi-caprini-di-montagna',
    '20000000-0000-4000-8000-000000000001',
    'Formaggi caprini di montagna',
    'Formaggi di latte di capra dei pascoli del Pollino, freschi o stagionati.',
    'Dai pascoli del Pollino nascono formaggi di capra lavorati in piccoli caseifici secondo la tradizione pastorale. Il latte di capra dà formaggi freschi dal sapore delicato e stagionati più intensi, da tavola o da condimento.',
    'Alimentari', 'Formaggi', 0, true, true, 1,
    '/filiere/home-formaggi.jpg', '/filiere/home-formaggi.jpg',
    'Formaggi caprini di montagna', 'manuale', true, false, now(), now()
  ),
  (
    'vino-verbicaro-doc-magliocco-greco-bianco',
    '20000000-0000-4000-8000-000000000004',
    'Vino Verbicaro DOC – Magliocco e Greco Bianco',
    'Vino della sottozona Verbicaro, da uve Magliocco e Greco Bianco coltivate sulle colline del Pollino.',
    'Verbicaro è un paese di vigne tra le colline del Pollino. Il vino Verbicaro DOC nasce dai vitigni locali Magliocco e Greco Bianco: un rosso caldo e speziato e un bianco sapido e agrumato, espressione del territorio tra la montagna e il mare di Scalea.',
    'Vini', 'Vini DOC', 0, true, true, 1,
    '/filiere/verbicaro-vigneto-terrazzato.jpg', '/filiere/verbicaro-vigneto-terrazzato.jpg',
    'Vino Verbicaro DOC – Magliocco e Greco Bianco', 'manuale', true, false, now(), now()
  )
on conflict (slug) where slug is not null do update set
  negozio_id = excluded.negozio_id,
  nome = excluded.nome,
  descrizione = excluded.descrizione,
  descrizione_completa = excluded.descrizione_completa,
  categoria = excluded.categoria,
  sottocategoria = excluded.sottocategoria,
  prezzo = excluded.prezzo,
  attivo = true,
  immagine = excluded.immagine,
  immagine_principale = excluded.immagine_principale,
  alt_text_immagine = excluded.alt_text_immagine,
  prodotto_tipico = true,
  updated_at = now();

commit;
