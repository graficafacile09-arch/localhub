-- Nuova foto per "Porcini freschi del Pollino" (Wikimedia Commons, CC BY-SA 4.0, Strobilomyces).
-- Il parametro ?v=2 forza i browser a ricaricare l'immagine.
update prodotti
set immagine = '/prodotti/porcini-freschi-pollino.jpg?v=2',
    immagine_principale = '/prodotti/porcini-freschi-pollino.jpg?v=2'
where slug = 'porcini-freschi-del-pollino';
