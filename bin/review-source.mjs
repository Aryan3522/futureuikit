// Operator only. This command displays access metadata, never source or payment credentials.
import { createClient } from "@supabase/supabase-js";
import env from "@next/env";
env.loadEnvConfig(process.cwd());
const [kind, value] = process.argv.slice(2);
if (!["order","payment","user"].includes(kind) || !value) {
  throw Error("Usage: node bin/review-source.mjs payment pay_... | order order_... | user USER_UUID");
}
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{
  auth:{persistSession:false,autoRefreshToken:false}
});
let query=db.from("premium_source_events")
  .select("recorded_at,browser_confirmed_at,component,action,grant_type,order_id,release_id")
  .order("recorded_at",{ascending:false}).limit(100);
if(kind==="user")query=query.eq("user_id",value);
else{
  const {data,error}=await db.from("checkout_orders").select("id,mode,status,slug,plan_id,paid_at")
    .eq(kind==="payment"?"payment_id":"provider_order",value).single();
  if(error||!data)throw Error("Order not found or database unavailable.");
  console.table([data]);
  query=query.eq("order_id",data.id);
}
const {data,error}=await query;
if(error)throw Error("History unavailable. Check the source-access migration and server configuration.");
if(data.length)console.table(data);
else console.log("No recorded events. History before the migration is unknown.");
