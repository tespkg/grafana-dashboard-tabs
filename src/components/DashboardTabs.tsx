import React, {useEffect, useState} from 'react';
import {PanelProps} from '@grafana/data';
import {getBackendSrv, locationService} from '@grafana/runtime';
import classNames from 'classnames';

import './dashbord-tabs.css'

interface Dashboard {
  id: number;
  uid: string;
  title: string;
  url: string;
  folderId: number;
}

const DashboardTabs: React.FC<PanelProps> = () => {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [currentDashboardUid, setCurrentDashboardUid] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboards = async () => {
      try {
        const location = locationService.getLocation();
        const match = location.pathname.match(/\/d\/([^\/]+)/);
        const uid = match ? match[1] : null;

        if (uid) {
          const currentDashboard = await getBackendSrv().get('/api/dashboards/uid/' + uid);
          setCurrentDashboardUid(currentDashboard.dashboard.uid);
          const folderId = currentDashboard.meta.folderId;

          const response = await getBackendSrv().get('/api/search', {type: "dash-db"});
          const allDashboards = response.map((d: any) => {
            let fId = d.folderId ? d.folderId : 0;
            return {
              id: d.id,
              uid: d.uid,
              title: d.title,
              url: d.url,
              folderId: fId,
            }
          })

          setDashboards(allDashboards.filter((d: any) => d.folderId === folderId));
        }
      } catch (error) {
        console.error('Error fetching dashboards:', error);
      }
    };

    fetchDashboards();
  }, []);

  return (
    <div className="dashboard-tabs">
      {dashboards.map((dashboard) => (
        <a
          key={dashboard.uid}
          href={dashboard.url}
          className={classNames('dashboard-tab-item', (dashboard.uid === currentDashboardUid ? 'active' : ''))}
        >
          {dashboard.title}
        </a>
      ))}
    </div>
  );
};

export default DashboardTabs;
