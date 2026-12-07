import { supabase } from "@/src/lib/supabase";

export default async function Home() {
  const { data, error } = await supabase.from("test_items").select("*");
  return <pre>{JSON.stringify(data ?? error, null, 2)}</pre>;
}
