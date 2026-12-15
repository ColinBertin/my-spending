alter table public.accounts
  add constraint accounts_id_currency_key unique (id, currency);

alter table public.transactions
  drop constraint transactions_account_id_fkey,
  add constraint transactions_account_currency_fkey
    foreign key (account_id, currency)
    references public.accounts (id, currency)
    on delete cascade;