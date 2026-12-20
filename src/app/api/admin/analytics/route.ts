import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "../../../../lib/adminApi";
import { getDb } from "../../../../lib/mongodb";

export async function GET(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const db = await getDb();
  const [totalVisits, topSections, countries] = await Promise.all([
    db.collection("analytics").countDocuments({ section: "page" }),
    db.collection("analytics").aggregate([
      { $match: { section: { $ne: "page" } } },
      { $group: { _id: "$section", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).toArray(),
    db.collection("analytics").aggregate([
      { $group: { _id: "$country", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).toArray()
  ]);

  return NextResponse.json({
    totalVisits,
    topSections: topSections.map((item) => ({ name: item._id || "Unknown", count: item.count })),
    countries: countries.map((item) => ({ name: item._id || "Unknown", count: item.count }))
  });
}
