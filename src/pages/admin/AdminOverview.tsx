import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine } from '@fortawesome/free-solid-svg-icons';
import { StatCard } from '../../components/admin/Animations';

export default function AdminOverview() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    Promise.all([
      supabase.from('experiences').select('*', { count: 'exact', head: true }),
      supabase.from('tech_stack').select('*', { count: 'exact', head: true }),
      supabase.from('certificates').select('*', { count: 'exact', head: true }),
      supabase.from('about').select('*', { count: 'exact', head: true }),
      supabase.from('widgets').select('*', { count: 'exact', head: true }),
      supabase.from('projects').select('*', { count: 'exact', head: true }),
    ]).then(([exp, tech, cert, about, wid, proj]) => {
      setCounts({
        Experiences: exp.count ?? 0,
        'Tech Stack': tech.count ?? 0,
        Certificates: cert.count ?? 0,
        About: about.count ?? 0,
        Widgets: wid.count ?? 0,
        Projects: proj.count ?? 0,
      });
    });
  }, []);

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faChartLine} style={{color: "#ff2d55", marginRight: 8}} /> Overview</h2>
      </div>

      <div className="admin-stats-grid">
        {Object.entries(counts).map(([label, count]) => (
          <StatCard key={label}>
            <div className="admin-stat-number">{count}</div>
            <div className="admin-stat-label">{label}</div>
          </StatCard>
        ))}
      </div>
    </div>
  );
}
