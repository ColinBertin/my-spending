update transactions
  set currency = upper(currency)
  where currency <> upper(currency);

alter table public.transactions
  add constraint transactions_currency_check
  check (currency in ('JPY', 'EUR', 'USD'));
