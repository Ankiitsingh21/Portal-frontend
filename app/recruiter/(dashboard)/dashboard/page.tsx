'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Briefcase, Calendar, FileText, Plus, UserCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatCard } from '@/components/stat-card';
import { PageHeader } from '@/components/page-header';
import { applicationsApi, jobsApi, JobWithMeta } from '@/lib/scn-api';
import { Application } from '@/lib/types';
import { getInitials } from '@/lib/format';

export default function RecruiterDashboardPage() {
  const jobsQuery = useQuery({ queryKey: ['recruiter-jobs'], queryFn: jobsApi.list });
  const applicationsQuery = useQuery({ queryKey: ['recruiter-applications'], queryFn: applicationsApi.recruiterList });
  const jobs: JobWithMeta[] = jobsQuery.data ?? [];
  const applications: Application[] = applicationsQuery.data ?? [];
  const activeJobs = jobs.filter((job) => job.status === 'published').length;
  const draftJobs = jobs.filter((job) => job.status === 'draft').length;
  const closedJobs = jobs.filter((job) => job.status === 'closed').length;
  const interviews = applications.filter((app) => app.status === 'interview_scheduled').length;
  const hired = applications.filter((app) => app.status === 'hired').length;

  return (
    <div className="space-y-8 pb-12 relative">
      {/* Ambient background blur for premium feel */}
      <div className="absolute top-0 left-1/4 w-1/2 h-64 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Premium Dashboard Header - Left Aligned */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-start gap-6 mt-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your live hiring overview.</p>
        </div>
        <Button asChild size="lg" className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
          <Link href="/recruiter/jobs/new">
            <Plus className="mr-2 h-5 w-5" />
            Post a Job
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Jobs Posted" value={jobs.length} icon={Briefcase} color="primary" delay={0} />
        <StatCard label="Total Applications" value={applications.length} icon={FileText} color="accent" delay={0.05} />
        <StatCard label="Interviews" value={interviews} icon={Calendar} color="warning" delay={0.1} />
        <StatCard label="Hired" value={hired} icon={UserCheck} color="success" delay={0.15} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Job Status Card */}
        <Card className="p-6 shadow-xl border-border/50 bg-card/80 backdrop-blur-xl flex flex-col">
          <h3 className="text-lg font-bold">Job Status</h3>
          <p className="text-sm text-muted-foreground mb-6">Current job postings</p>
          
          <div className="space-y-5 flex-1">
            {[
              { label: 'Active Jobs', value: activeJobs, color: 'bg-success' },
              { label: 'Draft Jobs', value: draftJobs, color: 'bg-warning' },
              { label: 'Closed Jobs', value: closedJobs, color: 'bg-muted-foreground' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50 hover:border-border transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${item.color} shadow-sm`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <Badge variant="secondary" className="px-2.5 py-0.5">{item.value}</Badge>
              </div>
            ))}
          </div>
          
          <Button variant="outline" className="mt-6 w-full border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors" asChild>
            <Link href="/recruiter/jobs">Manage Jobs</Link>
          </Button>
        </Card>

        {/* Recent Applications Card */}
        <Card className="p-6 lg:col-span-2 shadow-xl border-border/50 bg-card/80 backdrop-blur-xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Recent Applications</h3>
              <p className="text-sm text-muted-foreground">Latest worker submissions</p>
            </div>
            <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary transition-colors" asChild>
              <Link href="/recruiter/applications">View all <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
          
          <div className="space-y-2">
            {applications.slice(0, 6).map((app) => (
              <Link 
                key={app.id} 
                href="/recruiter/applications" 
                className="group flex items-center gap-4 rounded-xl p-3 transition-all hover:bg-background/80 hover:shadow-md border border-transparent hover:border-border/50"
              >
                <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
                    {getInitials(app.workerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 truncate">
                  <p className="truncate text-sm font-bold group-hover:text-primary transition-colors">{app.workerName}</p>
                  <p className="truncate text-xs text-muted-foreground mt-0.5">{app.job.title}</p>
                </div>
                <Badge variant="outline" className="capitalize text-xs px-2.5 py-1 bg-background shadow-sm border-muted">
                  {app.status.replace('_', ' ')}
                </Badge>
              </Link>
            ))}
            {!applications.length && (
              <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border/50 rounded-xl bg-background/30">
                <FileText className="h-8 w-8 text-muted-foreground mb-3 opacity-20" />
                <p className="text-sm font-medium">No applications yet</p>
                <p className="text-xs text-muted-foreground mt-1">Applications will appear here once workers apply.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
