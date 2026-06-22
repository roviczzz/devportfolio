import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFolderOpen, faCode, faCertificate, faSplotch, faUser,
  faCube, faImage, faCircleCheck, faFilePdf, faChartLine, faClock
} from '@fortawesome/free-solid-svg-icons';
import type { Widget } from '../../utils/types';

const CATEGORIES = [
  { key: 'Projects', icon: faFolderOpen },
  { key: 'Tech Stack', icon: faCode },
  { key: 'Experiences', icon: faSplotch },
  { key: 'Certificates', icon: faCertificate },
  { key: 'About', icon: faUser },
];

export default function AdminOverview() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [enabledWidgets, setEnabledWidgets] = useState(0);
  const [totalWidgets, setTotalWidgets] = useState(0);
  const [totalImages, setTotalImages] = useState(0);
  const [lastUpdated] = useState(() =>
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  );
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
        Projects: proj.count ?? 0,
        'Tech Stack': tech.count ?? 0,
        Experiences: exp.count ?? 0,
        Certificates: cert.count ?? 0,
        About: about.count ?? 0,
      });

      const enabled = (enabledRes.data as Widget[] | null)?.length ?? 0;
      setEnabledWidgets(enabled);
      setTotalWidgets(wid.count ?? 0);

      const allW = (allWidgets.data as Widget[] | null) ?? [];
      let imgCount = 0;
      for (const w of allW) {
        const cfg = w.config || {};
        if (w.type === 'desk' && Array.isArray(cfg.images)) imgCount += cfg.images.length;
        if (w.type === 'photo' && Array.isArray(cfg.photos)) imgCount += cfg.photos.length;
      }
      setTotalImages(imgCount);
      setHasResume((resumeRes.count ?? 0) > 0);
    });
  }, []);

  const maxCount = Math.max(...Object.values(counts), 1);

  return (
    <div>
      <div className="admin-page-header">
        <h2><FontAwesomeIcon icon={faChartLine} style={{ color: '#ff2d55', marginRight: 8 }} /> Overview</h2>
        <div className="overview-pills">
          <span className="overview-pill">
            <FontAwesomeIcon icon={faClock} style={{ marginRight: 4, fontSize: '0.65rem' }} />
            {lastUpdated}
          </span>
          <span className={`overview-pill ${hasResume ? 'pill-success' : 'pill-warning'}`}>
            <FontAwesomeIcon icon={faFilePdf} style={{ marginRight: 4, fontSize: '0.65rem' }} />
            {hasResume ? 'Resume Ready' : 'No Resume'}
          </span>
        </div>
      </div>

      <div className="overview-grid">
        <div className="overview-card">
          <h3 className="overview-card-title">Content Distribution</h3>
          <div className="bar-chart">
            {CATEGORIES.map(({ key, icon }) => {
              const count = counts[key] ?? 0;
              const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={key} className="bar-row">
                  <div className="bar-label">
                    <FontAwesomeIcon icon={icon} style={{ width: 14, color: '#86868b' }} />
                    <span>{key}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="bar-value">{count}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="overview-card">
          <h3 className="overview-card-title">System & Media</h3>
          <div className="sys-list">
            <div className="sys-item">
              <div className="sys-item-header">
                <span className="sys-item-label">
                  <FontAwesomeIcon icon={faCube} style={{ width: 14, color: '#86868b', marginRight: 6 }} />
                  Widgets Enabled
                </span>
                <span className="sys-item-value">{enabledWidgets} / {totalWidgets}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: totalWidgets > 0 ? `${(enabledWidgets / totalWidgets) * 100}%` : '0%' }} />
              </div>
            </div>
            <div className="sys-item">
              <div className="sys-item-header">
                <span className="sys-item-label">
                  <FontAwesomeIcon icon={faImage} style={{ width: 14, color: '#86868b', marginRight: 6 }} />
                  Media Assets
                </span>
                <span className="sys-item-value">{totalImages}</span>
              </div>
            </div>
            <div className="sys-item">
              <div className="sys-item-header">
                <span className="sys-item-label">
                  <FontAwesomeIcon icon={faCircleCheck} style={{ width: 14, color: '#30d158', marginRight: 6 }} />
                  System Status
                </span>
                <span className="sys-item-status">Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
