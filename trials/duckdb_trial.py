# 用 DuckDB 独立复算同类对照：同城、同区域、同室数、面积差 ≤20%（不含自身）的中位单价
import duckdb, json, sys
p = sys.argv[1] if len(sys.argv) > 1 else "sample.csv"
con = duckdb.connect()
con.execute(f"CREATE TABLE l AS SELECT row_number() OVER () AS id, * FROM read_csv_auto('{p}', header=true)")
rows = con.execute("""
SELECT a.id, a."小区", round(a."挂牌月租"/a."面积㎡", 2) AS unit,
       count(b.id) AS peers,
       median(b."挂牌月租"/b."面积㎡") AS med
FROM l a LEFT JOIN l b
  ON a."城市"=b."城市" AND a."区域"=b."区域" AND a."室数"=b."室数" AND a.id<>b.id
 AND abs(b."面积㎡"-a."面积㎡")/a."面积㎡"*100 <= 20
GROUP BY ALL ORDER BY a.id""").fetchall()
out = [{"id": r[0], "estate": r[1], "unit": r[2], "peers": r[3], "median": None if r[4] is None else round(r[4], 2)} for r in rows]
print(json.dumps({"duckdb": duckdb.__version__, "rows": out}, ensure_ascii=False))
