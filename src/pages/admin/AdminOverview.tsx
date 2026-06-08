import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faCube, faImage, faClock, faCircleCheck, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { StatCard } from '../../components/admin/Animations';
import type { Widget } from '../../utils/types';

export default function AdminOverview() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [enabledWidgets, setEnabledWidgets] = useState(0);
  const [totalImages, setTotalImages] = useState(0);
  const [lastUpdated, setLastUpdated] = useState('-');
  const [hasResume, setHasResume] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from('experiences').select('*', { count: 'exact', head: true }),
      supabase.from('tech_stack').select('*', { count: 'exact', head: true }),
      supabase.from('certificates').select('*', { count: 'exact', head: true }),
      supabase.from('about').select('*', { count: 'exact', head: true }),
      supabase.from('widgets').select('*', { count: 'exact', head: true }),
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('widgets').select('*').eq('is_enabled', true),
      supabase.from('widgets').select('*'),
      supabase.from('resume').select('*', { count: 'exact', head: true }),
    ]).then(([exp, tech, cert, about, wid, proj, enabledRes, allWidgets, resumeRes]) => {
      setCounts({
        Experiences: exp.count ?? 0,
        'Tech Stack': tech.count ?? 0,
        Certificates: cert.count ?? 0,
        About: about.count ?? 0,
        Widgets: wid.count ?? 0,
        Projects: proj.count ?? 0,
      });

      const enabled = (enabledRes.data as Widget[] | null)?.length ?? 0;
      setEnabledWidgets(enabled);

      const allW = (allWidgets.data as Widget[] | null) ?? [];
      let imgCount = 0;
      let latest = '';
      for (const w of allW) {
        const cfg = w.config || {};
        if (w.type === 'desk' && Array.isArray(cfg.images)) {
          imgCount += cfg.images.length;
        }
        if (w.type === 'photo' && Array.isArray(cfg.photos)) {
          imgCount += cfg.photos.length;
        }
        if (w.created_at && w.created_at > latest) latest = w.created_at;
      }
      setTotalImages(imgCount);
      setHasResume((resumeRes.count ?? 0) > 0);
      if (latest) {
        const d = new Date(latest);
        setLastUpdated(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
      }
    });
  }, []);

  const analytics = [
    { label: 'Active Widgets', value: enabledWidgets, icon: faCube, color: '#30d158', bg: 'rgba(48,209,88,0.1)' },
    { label: 'Media Assets', value: totalImages, icon: faImage, color: '#007aff', bg: 'rgba(0,122,255,0.1)' },
    { label: 'Resume', value: hasResume ? 'Uploaded' : 'Missing', icon: faFilePdf, color: hasResume ? '#30d158' : '#ff2d55', bg: hasResume ? 'rgba(48,209,88,0.1)' : 'rgba(255,45,85,0.1)' },
    { label: 'Last Updated', value: lastUpdated, icon: faClock, color: '#ff9f0a', bg: 'rgba(255,159,10,0.1)' },
    { label: 'System Status', value: 'Operational', icon: faCircleCheck, color: '#30d158', bg: 'rgba(48,209,88,0.1)' },
  ];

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

      <div className="admin-analytics-grid">
        {analytics.map((item) => (
          <div key={item.label} className="p-card p-shadow-2" style={{ background: item.bg, border: '1px solid rgba(0,0,0,0.06)', marginTop: 0 }}>
            <div className="p-card-content" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '1.5rem', color: item.color, marginBottom: '0.35rem' }}>
                <FontAwesomeIcon icon={item.icon} />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1d1d1f', lineHeight: 1.2 }}>{item.value}</div>
              <div style={{ fontSize: '0.8rem', color: '#86868b', marginTop: '0.25rem' }}>{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
