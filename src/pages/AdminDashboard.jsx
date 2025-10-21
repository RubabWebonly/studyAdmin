// məsələn: src/pages/Dashboard.jsx
import DashboardTopRow from "../common/DashboardTopRow";
import DashboardQuickLinks from "../common/DashboardQuickLinks.jsx";
import DashboardInsights from "../common/DashboardInsights.jsx";
import StudentStatsCard from "../common/StudentStatsCard.jsx";
export default function AdminDashboard() {
  return (
    <div className="p-6">
      <DashboardTopRow />
     
<section className="mt-12">
     <DashboardQuickLinks />
</section>
<section className="mt-12">
     <DashboardInsights />
</section>
<section className="mt-12">
     <StudentStatsCard />
</section>
    </div>
  );
}
