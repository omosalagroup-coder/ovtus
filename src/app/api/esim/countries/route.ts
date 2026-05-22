import { ok } from "@/lib/http";

export async function GET() {
  return ok([
    { country: "Nigeria", region: "West Africa" },
    { country: "United Kingdom", region: "Europe" },
    { country: "United Arab Emirates", region: "Middle East" },
    { country: "United States", region: "North America" },
    { country: "Global", region: "Temporary" }
  ]);
}
