-- Aggiornamento testi di filiera (28/12/2026).
-- 1) Le descrizioni "prodotto dimostrativo nella selezione delle eccellenze"
--    sono sostituite con testi di filiera: origine, lavorazione, identità.
-- 2) Due nomi commerciali fittizi diventano categorie produttive istituzionali.
-- Migrazione idempotente: se una riga non esiste, l'UPDATE non fa nulla.

-- ───────────────────────────────────────────────────────────────────────────
-- 1) PRODOTTI: descrizioni di filiera
-- ───────────────────────────────────────────────────────────────────────────

update public.prodotti
set descrizione = $$Olive schiacciate secondo la tradizione calabrese: le olive vengono schiacciate a mano, condite con aglio, peperoncino e origano e lasciate in salamoia. Sono un contorno tipico della dispensa delle aree collinari della Calabria.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%olive schiacciate%';

update public.prodotti
set descrizione = $$Confettura di bergamotto ottenuta dalla buccia e dal succo del bergamotto di Reggio Calabria, agrume coltivato sulla costa dello Ionio. Il frutto è raccolto in inverno e lavorato in giornata per conservarne l'aroma.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%confettura di bergamotto%';

update public.prodotti
set descrizione = $$Miele aromatizzato al bergamotto: miele di produzione locale arricchito con essenza di bergamotto di Reggio Calabria. Il profilo agrumato accompagna formaggi freschi e dolci della tradizione.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%miele aromatizzato%';

update public.prodotti
set descrizione = $$Miele millefiori prodotto dalle api dei fiori dei prati e dei pascoli calabresi. La stagione di raccolta ne determina il colore e il profumo, che cambiano con la fioritura dell'anno.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%miele millefiori%';

update public.prodotti
set descrizione = $$Peperone dolce essiccato al sole, metodo tradizionale delle famiglie calabresi. Dopo la raccolta estiva i peperoni sono fatti asciugare all'aria e al sole e conservati per l'inverno.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%peperone dolce essiccato%';

update public.prodotti
set descrizione = $$Cirò Classico DOCG rosso da uve Gaglioppo delle colline di Cirò, in provincia di Crotone. È un vino della denominazione più antica della Calabria, prodotto secondo il disciplinare.$$,
    updated_at = now()
where descrizione ilike '%prodotto dimostrativo%'
  and nome ilike '%cirò%';

-- ───────────────────────────────────────────────────────────────────────────
-- 2) NEGOZI / PRODUTTORI: nomi istituzionali
-- ───────────────────────────────────────────────────────────────────────────

update public.negozi
set nome = 'Produttori Custodi del Pollino',
    updated_at = now()
where nome ilike 'Bottega del Pollino%';

update public.negozi
set nome = 'Filiera Agricola del Pollino e Alto Tirreno',
    updated_at = now()
where nome ilike 'Sapori di Castrovillari%';
