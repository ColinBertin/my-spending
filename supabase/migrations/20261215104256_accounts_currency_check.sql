alter table public.accounts
  add constraint accounts_currency_check
  check (currency in ('JPY', 'EUR', 'USD'));
