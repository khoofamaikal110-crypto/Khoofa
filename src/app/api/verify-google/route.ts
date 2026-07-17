import { NextResponse } from "next/server";

export async function GET() {
  const content = "google-site-verification: googleaeb8dc0d4f238adc.html";
  
  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
