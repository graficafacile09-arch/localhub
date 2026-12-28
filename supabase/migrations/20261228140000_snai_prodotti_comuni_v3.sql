-- Rimuove dal catalogo pubblico la carne di capretto e corregge le foto di porcini e peperoncino
update public.prodotti set attivo = false where slug = 'carne-di-capretto-di-montagna';

update public.prodotti
set immagine = '/prodotti/porcini-freschi-pollino.jpg',
    immagine_principale = '/prodotti/porcini-freschi-pollino.jpg'
where slug = 'porcini-freschi-del-pollino';

update public.prodotti set attivo = true where slug in ('porcini-freschi-del-pollino', 'igp-peperoncino-calabria');
