import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock3, MapPin, Video } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = { title: "Interview Schedule | AllJobMitra", robots: { index: false, follow: false } };

export default async function InterviewsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Finterviews");
  const allowedRoles = ["JOB_SEEKER", "EMPLOYER", "RECRUITER", "ADMIN", "SUPER_ADMIN"];
  if (!session.user.roles.some((role) => allowedRoles.includes(role))) redirect("/account/roles");

  const interviews = process.env.DATABASE_URL
    ? await prisma.interview.findMany({
        where: {
          OR: [
            { application: { applicantId: session.user.id } },
            { application: { job: { company: { members: { some: { userId: session.user.id } } } } } },
          ],
        },
        include: {
          application: {
            include: {
              job: { select: { title: true, company: { select: { name: true } } } },
              applicant: { select: { name: true } },
            },
          },
        },
        orderBy: { scheduledAt: "asc" },
      })
    : [];

  return (
    <main className="min-h-[65vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Recruitment workspace</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)]">Interview schedule</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Review interviews connected to your candidate applications or employer company. Meeting details are shown only when provided by the organizer.</p>
        {interviews.length ? (
          <div className="mt-7 grid gap-4">
            {interviews.map((interview) => (
              <article key={interview.id} className="rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-black text-[var(--dark-navy)]">{interview.application.job.title}</h2>
                    <p className="mt-1 text-sm font-bold text-[var(--muted)]">
                      {interview.application.job.company?.name || "Employer"}
                      {session.user.roles.some((role) => ["EMPLOYER", "RECRUITER"].includes(role)) ? ` · Candidate: ${interview.application.applicant.name || "Applicant"}` : ""}
                    </p>
                  </div>
                  <span className="w-fit rounded-full bg-[var(--lavender)] px-3 py-1 text-xs font-black text-[var(--primary)]">{interview.status.replaceAll("_", " ")}</span>
                </div>
                <div className="mt-5 grid gap-3 text-sm text-[#545a6e] sm:grid-cols-2">
                  <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />{interview.scheduledAt.toLocaleString("en-IN")}</p>
                  <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />{interview.duration} minutes · {interview.interviewType.replaceAll("_", " ")}</p>
                  {interview.meetingUrl ? <a href={interview.meetingUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-bold text-[var(--primary)]"><Video className="h-4 w-4" aria-hidden="true" />Open meeting link</a> : null}
                  {interview.location ? <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />{interview.location}</p> : null}
                </div>
                {interview.instructions ? <p className="mt-4 rounded-xl bg-[var(--background)] p-4 text-sm leading-6 text-[var(--muted)]">{interview.instructions}</p> : null}
                <Link href="/job-seeker/applications" className="mt-4 inline-flex text-sm font-bold text-[var(--primary)]">View applications →</Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
            <h2 className="mt-3 font-black text-[var(--dark-navy)]">No interviews scheduled</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">When an employer schedules an interview for one of your applications, or your team schedules one with a candidate, the recorded details will appear here.</p>
            <Link href="/jobs" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[var(--primary)] px-4 text-sm font-bold text-white">Browse published jobs</Link>
          </div>
        )}
      </div>
    </main>
  );
}
