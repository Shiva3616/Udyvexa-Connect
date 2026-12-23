import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardMetrics } from '@/store/slices/dashboardSlice';
import { CALENDAR_MONTHS } from '@/utils/date';
import { ProjectShowcase } from '@/components/dashboard/ProjectShowcase';
import { CalendarFilter } from '@/components/dashboard/CalendarFilter';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { AnalyticsBars } from '@/components/dashboard/AnalyticsBars';
import { AnalyticsChart } from '@/components/dashboard/AnalyticsChart';
import { PageLoader } from '@/components/common/PageLoader';
import { useAuth } from '@/hooks/useAuth';
import ClientDashboardPage from '@/pages/ClientDashboardPage';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { role } = useAuth();
  const { selectedYear, selectedMonth, metrics, trend, loading } = useSelector(
    (state) => state.dashboard
  );

  useEffect(() => {
    if (role === 'customer') return;
    dispatch(fetchDashboardMetrics({ year: selectedYear, month: selectedMonth }));
  }, [dispatch, role, selectedYear, selectedMonth]);

  const periodLabel = `${CALENDAR_MONTHS[selectedMonth - 1]} ${selectedYear}`;

  const handleSelectPeriod = (year, month) => {
    dispatch(fetchDashboardMetrics({ year, month }));
  };

  if (role !== 'customer' && loading) {
    return <PageLoader label="Loading dashboard metrics..." />;
  }

  if (role === 'customer') return <ClientDashboardPage />;

  return (
    <section className="page-view active-page" id="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Welcome back! Here&apos;s what&apos;s happening with your projects.</p>
        </div>

        <CalendarFilter
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          onSelectPeriod={handleSelectPeriod}
        />
      </div>

      <ProjectShowcase />

      <KpiCards metrics={metrics} />

      <div className="dashboard-analytics-grid">
        <AnalyticsBars metrics={metrics} periodLabel={periodLabel} />
        <AnalyticsChart data={trend} periodLabel={periodLabel} />
      </div>
    </section>
  );
}
