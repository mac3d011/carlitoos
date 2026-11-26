-- CarlitoOS · banco de dados
-- Como usar: Supabase → SQL Editor → New query → cola tudo isso → Run.

-- TVs da loja
create table if not exists telas (
  id          text primary key,                 -- ex: 'balcao', 'expedicao'
  nome        text not null,
  modo_padrao text not null default 'loja',     -- loja | equipe
  intervalo_de  time default '12:00',
  intervalo_ate time default '13:30',
  visto_em    timestamptz,                      -- última vez que o box deu sinal
  criado_em   timestamptz default now()
);

-- Tudo que passa nas TVs
create table if not exists conteudos (
  id          uuid primary key default gen_random_uuid(),
  modelo      text not null,                    -- destaque | oferta | aviso | aniversario | imagem | video | ia
  tema        text not null default 'padrao',   -- padrao | bf | natal
  dados       jsonb not null default '{}',      -- textos, preço, caminho da foto...
  pedido_ia   text,                             -- quando modelo = 'ia': o que a pessoa pediu
  modo        text not null default 'loja',     -- em qual modo passa: loja | intervalo | equipe
  telas       text[] not null default '{}',     -- vazio = todas as TVs
  inicio      date,                             -- vazio = já
  fim         date,                             -- vazio = sem data pra sair
  ativo       boolean not null default true,
  ordem       int not null default 0,
  status      text not null default 'fila',     -- fila | gerando | pronto | erro
  erro        text,
  video       text,                             -- caminho do mp4 no bucket 'videos'
  duracao     real,
  criado_por  uuid default auth.uid(),
  autor       text,
  criado_em   timestamptz default now(),
  atualizado_em timestamptz default now()
);
create index if not exists conteudos_status on conteudos(status);

-- Segurança: só quem tem login mexe; o box só lê o que está pronto
alter table telas enable row level security;
alter table conteudos enable row level security;

drop policy if exists "equipe le telas" on telas;
drop policy if exists "equipe edita telas" on telas;
drop policy if exists "equipe le conteudos" on conteudos;
drop policy if exists "equipe edita conteudos" on conteudos;
create policy "equipe le telas" on telas for select to authenticated using (true);
create policy "equipe edita telas" on telas for all to authenticated using (true) with check (true);
create policy "equipe le conteudos" on conteudos for select to authenticated using (true);
create policy "equipe edita conteudos" on conteudos for all to authenticated using (true) with check (true);

-- O que o box enxerga (sem login): só conteúdo pronto e ligado
create or replace view programacao with (security_invoker = false) as
  select id, modo, telas, inicio, fim, ordem, video, duracao, atualizado_em
  from conteudos
  where status = 'pronto' and ativo and video is not null;
grant select on programacao to anon;

-- O box avisa que está vivo e recebe a configuração da TV dele
create or replace function ping_tela(p_id text)
returns telas language plpgsql security definer set search_path = public as $$
declare t telas;
begin
  update telas set visto_em = now() where id = p_id returning * into t;
  return t;
end $$;
grant execute on function ping_tela(text) to anon;

-- Quando alguém edita um conteúdo, ele volta pra fila pra gerar o vídeo de novo
create or replace function conteudo_editado() returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  if (new.dados is distinct from old.dados or new.tema is distinct from old.tema or new.modelo is distinct from old.modelo
      or new.pedido_ia is distinct from old.pedido_ia) and new.status = old.status then
    new.status = 'fila'; new.erro = null;
  end if;
  return new;
end $$;
drop trigger if exists conteudo_editado on conteudos;
create trigger conteudo_editado before update on conteudos for each row execute function conteudo_editado();

-- Arquivos: 'uploads' (fotos e vídeos enviados, privado) e 'videos' (prontos pro box, público)
insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('videos', 'videos', true) on conflict (id) do nothing;

drop policy if exists "equipe sobe arquivos" on storage.objects;
drop policy if exists "equipe ve arquivos" on storage.objects;
create policy "equipe sobe arquivos" on storage.objects for insert to authenticated with check (bucket_id = 'uploads');
drop policy if exists "equipe apaga arquivos" on storage.objects;
create policy "equipe apaga arquivos" on storage.objects for delete to authenticated using (bucket_id = 'uploads');
create policy "equipe ve arquivos" on storage.objects for select to authenticated using (bucket_id in ('uploads','videos'));

-- Acesso pela API (o login + as regras acima é que protegem os dados)
grant select, insert, update, delete on telas, conteudos to authenticated;
grant select on programacao to anon, authenticated;

-- TVs iniciais (pode mudar depois pelo painel)
insert into telas (id, nome, modo_padrao) values
  ('balcao', 'TV do balcão', 'loja'),
  ('expedicao', 'TV da expedição', 'equipe')
on conflict (id) do nothing;

-- Atualização ao vivo no painel
do $$ begin
  begin alter publication supabase_realtime add table conteudos; exception when others then null; end;
  begin alter publication supabase_realtime add table telas; exception when others then null; end;
end $$;
