import React, { useState } from 'react';
import styles from './FleetPanel.module.css';
import { MOCK_FLEET, FLEET_STATS } from '../../data/mockData';

const STATUS_META = {
  moving:  { label: 'يتحرك',  color: '#2d5a3d', bg: '#eaf3ec' },
  idle:    { label: 'خامل',   color: '#c87f0a', bg: '#fdf5e6' },
  stopped: { label: 'متوقف',  color: '#c0392b', bg: '#fdf0ee' },
};
const TYPE_ICON = { truck: '🚛', van: '🚐', car: '🚗' };

function VehicleCard({ v, selected, onSelect }) {
  const sm = STATUS_META[v.status] || STATUS_META.idle;
  return (
    <div
      className={`${styles.vCard} ${selected ? styles.vCardSelected : ''}`}
      onClick={() => onSelect(v.id)}
    >
      <div className={styles.vTop}>
        <span className={styles.vIcon}>{TYPE_ICON[v.type]}</span>
        <div className={styles.vInfo}>
          <div className={styles.vId}>{v.id}</div>
          <div className={styles.vDriver}>{v.driver}</div>
        </div>
        <span className={styles.vStatus} style={{ color: sm.color, background: sm.bg }}>
          {sm.label}
        </span>
      </div>
      <div className={styles.vRoute}>{v.route}</div>
      <div className={styles.vMeta}>
        <span>🏎 {v.speed} كم/س</span>
        <span>⛽ {v.fuel}%</span>
        <span>⏱ {v.eta}</span>
      </div>
      {v.alerts.length > 0 && (
        <div className={styles.vAlerts}>
          {v.alerts.map((a, i) => (
            <span key={i} className={styles.vAlert}>⚠ {a}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function FuelBar({ pct }) {
  const color = pct > 60 ? '#2d5a3d' : pct > 30 ? '#c87f0a' : '#c0392b';
  return (
    <div className={styles.fuelBar}>
      <div className={styles.fuelFill} style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export default function FleetPanel({ onClose }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? MOCK_FLEET : MOCK_FLEET.filter(v => v.status === filter);
  const selectedV = MOCK_FLEET.find(v => v.id === selected);

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.title}>🚛 إدارة الأسطول</div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Stats bar */}
        <div className={styles.statsRow}>
          <div className={styles.stat}><span className={styles.statVal}>{FLEET_STATS.totalVehicles}</span><span className={styles.statLbl}>مركبة</span></div>
          <div className={styles.stat}><span className={styles.statVal} style={{ color: '#2d5a3d' }}>{FLEET_STATS.activeNow}</span><span className={styles.statLbl}>نشطة</span></div>
          <div className={styles.stat}><span className={styles.statVal}>{FLEET_STATS.totalKmToday}</span><span className={styles.statLbl}>كم اليوم</span></div>
          <div className={styles.stat}><span className={styles.statVal} style={{ color: '#2d5a3d' }}>{FLEET_STATS.fuelSaved}L</span><span className={styles.statLbl}>وقود موفر</span></div>
          <div className={styles.stat}><span className={styles.statVal}>{FLEET_STATS.deliveries}</span><span className={styles.statLbl}>توصيل</span></div>
        </div>

        <div className={styles.body}>
          {/* List */}
          <div className={styles.listCol}>
            <div className={styles.filters}>
              {['all', 'moving', 'idle', 'stopped'].map(f => (
                <button
                  key={f}
                  className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {{ all: 'الكل', moving: 'يتحرك', idle: 'خامل', stopped: 'متوقف' }[f]}
                </button>
              ))}
            </div>
            <div className={styles.list}>
              {filtered.map(v => (
                <VehicleCard key={v.id} v={v} selected={selected === v.id} onSelect={setSelected} />
              ))}
            </div>
          </div>

          {/* Detail */}
          <div className={styles.detailCol}>
            {selectedV ? (
              <>
                <div className={styles.detailTitle}>{TYPE_ICON[selectedV.type]} {selectedV.driver}</div>
                <div className={styles.detailId}>مركبة: {selectedV.id}</div>

                <div className={styles.detailSection}>
                  <div className={styles.dsTitle}>المسار الحالي</div>
                  <div className={styles.dsValue}>{selectedV.route}</div>
                  <div className={styles.dsEta}>وقت الوصول: {selectedV.eta}</div>
                </div>

                <div className={styles.detailSection}>
                  <div className={styles.dsTitle}>مستوى الوقود</div>
                  <FuelBar pct={selectedV.fuel} />
                  <div className={styles.dsMeta}>{selectedV.fuel}% متبقي</div>
                </div>

                <div className={styles.detailSection}>
                  <div className={styles.dsTitle}>السرعة الحالية</div>
                  <div className={styles.speedGauge}>
                    <div className={styles.speedVal}>{selectedV.speed}</div>
                    <div className={styles.speedUnit}>كم/س</div>
                  </div>
                </div>

                {selectedV.alerts.length > 0 && (
                  <div className={styles.detailSection}>
                    <div className={styles.dsTitle}>تنبيهات</div>
                    {selectedV.alerts.map((a, i) => (
                      <div key={i} className={styles.alertRow}>⚠ {a}</div>
                    ))}
                  </div>
                )}

                <button className={styles.routeBtn}>🗺 تحسين مسار هذه المركبة</button>
              </>
            ) : (
              <div className={styles.emptyDetail}>
                <div className={styles.emptyIcon}>🚛</div>
                <div>اختر مركبة لعرض تفاصيلها</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
