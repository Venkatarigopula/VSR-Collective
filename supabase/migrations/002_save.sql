begin;
create function public.save_product(record_data jsonb, photos text[]) returns text[]
language plpgsql security invoker set search_path='' as $$
declare r public.products; old_paths text[] := '{}';
begin
 r:=jsonb_populate_record(null::public.products,record_data);
 if r.id is not null then
 perform 1 from public.products where id=r.id for update;
 if not found then raise exception 'Missing product'; end if;
 update public.products set name=r.name,sku=r.sku,slug=r.slug,description=r.description,category_id=r.category_id,subcategory_id=r.subcategory_id,price=r.price,original=r.original,stock=r.stock,available=r.available,active=r.active,published=r.published,featured=r.featured,trending=r.trending,is_new=r.is_new where id=r.id;
 else
 insert into public.products(name,sku,slug,description,category_id,subcategory_id,price,original,stock,available,active,published,featured,trending,is_new)
 values(r.name,r.sku,r.slug,r.description,r.category_id,r.subcategory_id,r.price,r.original,r.stock,r.available,r.active,r.published,r.featured,r.trending,r.is_new) returning id into r.id;
 end if;
 if r.featured then insert into public.featured_collections(product_id) values(r.id) on conflict do nothing;
 else delete from public.featured_collections where product_id=r.id; end if;
 if cardinality(photos)>0 then
 select array_agg(path) into old_paths from public.product_images where product_id=r.id;
 delete from public.product_images where product_id=r.id;
 insert into public.product_images select r.id,ord-1,val from unnest(photos) with ordinality t(val,ord);
 end if;
 return coalesce(old_paths,'{}');
end $$;
revoke all on function public.save_product(jsonb,text[]) from public,anon,authenticated;
grant execute on function public.save_product(jsonb,text[]) to service_role;
commit;
