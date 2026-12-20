import type { NextRequest } from "next/server";
import { deleteCollectionItem, guardAdminRequest, listCollection, saveCollectionItem } from "../../../../lib/adminApi";

export async function GET(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;
  return listCollection("experience");
}

export async function POST(request: NextRequest) {
  return saveCollectionItem(request, "experience");
}

export async function DELETE(request: NextRequest) {
  return deleteCollectionItem(request, "experience");
}
