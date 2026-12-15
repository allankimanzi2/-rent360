import { Suspense } from "react";
import { connection } from "next/server";
import ReportsWorkspace from "@/components/dashboard/ReportsWorkspace";
import { getExecutiveReport } from "@/lib/services/reports";
async function Content({searchParams}:{searchParams:Promise<{year?:string}>}) {
  await connection();
  const query=await searchParams;
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit"}).formatToParts(new Date());
  const current=Number(parts.find(p=>p.type==="year")?.value);
  const requested=Number(query.year);
  const year=Number.isInteger(requested)&&requested>=1900&&requested<=Math.min(current,2100)?requested:current;
  const report=await getExecutiveReport(year);
  return <div className="space-y-6"><form method="get" className="flex flex-wrap items-center gap-3 print:hidden"><label>Reporting year <input name="year" type="number" min="1900" max={Math.min(current,2100)} defaultValue={year} required className="ml-3 w-28 rounded-xl bg-white p-3"/></label><button className="rounded-full bg-white px-5 py-3 text-sm">Load report</button></form><ReportsWorkspace key={year} year={year} initialMonth={year===current?parts.find(p=>p.type==="month")?.value??"01":"all"} {...report}/></div>;
}
export default function Page({searchParams}:{searchParams:Promise<{year?:string}>}) {
  return <main><div className="mb-8"><p className="text-xs uppercase tracking-widest text-gray-500">Executive intelligence / Reports</p><h1 className="mt-4 font-serif text-5xl md:text-6xl">The bigger picture.</h1><p className="mt-3 text-sm text-gray-600">Understand the financial performance of your portfolio.</p></div><Suspense fallback={<p>Preparing executive reports...</p>}><Content searchParams={searchParams}/></Suspense></main>;
}
