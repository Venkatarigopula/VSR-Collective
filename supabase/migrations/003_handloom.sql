insert into public.subcategories(category_id,name)
select id,'Premium Handloom Sarees' from public.categories where slug='sarees'
on conflict(category_id,name) do nothing;
