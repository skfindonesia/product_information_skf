import { NextResponse } from "next/server";
import { Pool } from "pg";

export const dynamic = "force-dynamic";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET() {
  try {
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
      bt.basic_type_code AS basic_type,
      f.family_code      AS component_type,
      SUM(sr.qty)::bigint AS qty
    FROM public.component_stock_raw sr
    JOIN comp c
      ON c.master_ipd = sr.master_ipd
    JOIN public.basic_type bt
      ON bt.id = c.basic_type_id
    JOIN public._family f
      ON f.id = c.family_id
    GROUP BY
      bt.basic_type_code,
      f.family_code
    ORDER BY
      bt.basic_type_code,
      f.family_code;

    `;

    const { rows } = await pool.query(query);
    return NextResponse.json(rows);
  } catch (error) {
    console.error("API /product error:", error);
    return NextResponse.json([], { status: 500 });
  }
}

