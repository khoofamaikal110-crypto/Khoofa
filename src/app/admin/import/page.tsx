import type { Metadata } from "next";
import { ImportClient } from "@/components/import-client";

export const metadata: Metadata = {
  title: "Bulk Import",
  description:
    "Upload a CSV or Excel file and publish every product in it to the Khoofa Shopping ⭐ store automatically.",
};

export default function BulkImportPage() {
  return <ImportClient />;
}
