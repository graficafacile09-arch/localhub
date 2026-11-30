-- RadiciScan — Salsiccia e Soppressata di Calabria DOP nel registro curato
--
-- Perché serve: il livello VERIFICATO richiede una riga `denominazione`
-- attiva in `radiscan_fonti` (vincolo `radiscan_analisi_verificato_con_fonte`
-- e trigger `radiscan_valida_fonte_analisi`). Senza queste righe, quando il
-- server eAmbrosia non risponde entro il timeout, ogni scansione resta
-- `non_verificato` anche se la denominazione è nel Registro Calabria.
--
-- Fonti verificate il 2026-11-30 sulle schede eAmbrosia:
-- - Salsiccia di Calabria DOP: file number PDO-IT-1568, EUGI00000013346,
--   registrazione 21/01/1998, GUUE L 15 del 21/01/1998 (Reg. CE n. 134/98);
-- - Soppressata di Calabria DOP: file number PDO-IT-1569, EUGI00000013347,
--   registrazione 21/01/1998, GUUE L 15 del 21/01/1998 (Reg. CE n. 134/98).
-- Area di produzione di entrambe: intero territorio della Regione Calabria
-- (disciplinare; schede MASAF e Qualigeo).
--
-- L'id è lasciato al default gen_random_uuid(): nessun UUID inventato.
-- La migration è idempotente sullo slug e non tocca schema, policy o funzioni.

begin;

do $$
begin
  if exists (
    select 1
      from public.radiscan_fonti
     where slug in (
       'salsiccia-di-calabria-dop',
       'soppressata-di-calabria-dop'
     )
       and tipo_atto <> 'denominazione'
  ) then
    raise exception
      'Uno degli slug RadiciScan è già usato da una fonte non-denominazione';
  end if;
end
$$;

insert into public.radiscan_fonti as f
  (slug, denominazione, tipo_atto, schema_qualita, territorio, ente,
   url_ufficiale, riferimento_normativo, consultata_il, attiva, note)
values
  (
    'salsiccia-di-calabria-dop',
    'Salsiccia di Calabria',
    'denominazione',
    'DOP',
    'Intero territorio della Regione Calabria',
    'Commissione europea — DG Agricoltura e sviluppo rurale (eAmbrosia)',
    'https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000013346',
    'Official Journal L 15, 21.01.1998 (Reg. CE n. 134/98)',
    date '2026-11-30',
    true,
    'Scheda eAmbrosia EUGI00000013346, file number PDO-IT-1568; verifica del 2026-11-30.'
  ),
  (
    'soppressata-di-calabria-dop',
    'Soppressata di Calabria',
    'denominazione',
    'DOP',
    'Intero territorio della Regione Calabria',
    'Commissione europea — DG Agricoltura e sviluppo rurale (eAmbrosia)',
    'https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000013347',
    'Official Journal L 15, 21.01.1998 (Reg. CE n. 134/98)',
    date '2026-11-30',
    true,
    'Scheda eAmbrosia EUGI00000013347, file number PDO-IT-1569; verifica del 2026-11-30.'
  )
on conflict (slug) do update
set
  denominazione = excluded.denominazione,
  tipo_atto = excluded.tipo_atto,
  schema_qualita = excluded.schema_qualita,
  territorio = excluded.territorio,
  ente = excluded.ente,
  url_ufficiale = excluded.url_ufficiale,
  riferimento_normativo = excluded.riferimento_normativo,
  consultata_il = excluded.consultata_il,
  attiva = excluded.attiva,
  note = excluded.note,
  aggiornato_il = now()
where f.tipo_atto = 'denominazione';

notify pgrst, 'reload schema';

commit;
