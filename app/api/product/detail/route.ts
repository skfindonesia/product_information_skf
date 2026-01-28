import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const basicType = searchParams.get("basicType");
  const family = searchParams.get("family");

  if (!basicType || !family) {
    return NextResponse.json([]);
  }

 const query = `
  WITH comp AS (
    SELECT DISTINCT ON (master_ipd)
      master_ipd,
      basic_type_id,
      family_id,
      supplier_id
    FROM public.component
    ORDER BY master_ipd, id
  )
  SELECT
    f.family_code       AS family,
    s.supplier_code     AS supplier,
    sr.location,
    SUM(sr.qty)::bigint AS qty
  FROM public.component_stock_raw sr
  JOIN comp c
    ON c.master_ipd = sr.master_ipd
  JOIN public.basic_type bt
    ON bt.id = c.basic_type_id
  JOIN public._family f
    ON f.id = c.family_id
  JOIN public.supplier s
    ON s.id = c.supplier_id
  WHERE bt.basic_type_code = $1
    AND f.family_code = $2
  GROUP BY
    f.family_code,
    s.supplier_code,
    sr.location
  ORDER BY
    s.supplier_code,
    sr.location;

`;


  try {
    const { rows } = await pool.query(query, [basicType, family]);
    return NextResponse.json(rows);
  } catch (err) {
    console.error("DETAIL API ERROR:", err);
    return NextResponse.json([]);
  }
}
