-- La nuova foto ha un nome nuovo (senza query string, che next/image non accetta).
update prodotti
set immagine = '/prodotti/porcini-freschi-pollino-v2.jpg',
    immagine_principale = '/prodotti/porcini-freschi-pollino-v2.jpg'
where slug = 'porcini-freschi-del-pollino';
