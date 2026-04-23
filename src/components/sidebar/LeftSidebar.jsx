import React from 'react';
import styles from './LeftSidebar.module.css';
import { NODE_TYPES, MOCK_ROAD_CONGESTION } from '../../data/mockData';

function SbSection({ title, badge, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.title}>
        <span>{title}</span>
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>
      {children}
    </div>
  );
}

function CongestionBar({ name, pct, level }) {
  const colors = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--clear)' };
  return (
    <div className={styles.roadRow}>
      <div className={styles.roadHead}>
        <span className={styles.roadName}>{name}</span>
        <span className={styles.roadPct} style={{ color: colors[level] }}>{pct}%</span>
      </div>
      <div className={styles.cbar}>
        <div className={styles.cbarFill} style={{ width: `${pct}%`, background: colors[level] }}/>
      </div>
    </div>
  );
}

export default function LeftSidebar({ nodes, edges, onAddNode, activeTool, showToast, onOpenParking, onOpenDecision }) {
  const handleDragStart = (e, nodeType) => {
    e.dataTransfer.setData('nodeType', JSON.stringify(nodeType));
  };
  const handleNodeTileClick = (nodeType) => {
    if (activeTool === 'node') {
      onAddNode(nodeType, 300 + Math.random() * 200, 200 + Math.random() * 200);
    } else {
      showToast('💡 اختر أداة "عقدة" أو اسحب العنصر للخريطة');
    }
  };

  return (
    <aside className={`${styles.sidebar} sb-scroll`}>
      {/* Quick actions */}
      <SbSection title="إجراءات سريعة">
        <div className={styles.quickBtns}>
          <button className={styles.quickBtn} onClick={onOpenDecision}>
            <span>🧠</span><span>أفضل وقت؟</span>
          </button>
          <button className={styles.quickBtn} onClick={onOpenParking}>
            <span>🅿</span><span>مواقف قريبة</span>
          </button>
        </div>
      </SbSection>

      {/* Node Palette */}
      <SbSection title="العناصر" badge={`${NODE_TYPES.length}`}>
        <div className={styles.palette}>
          {NODE_TYPES.map(nt => (
            <div
              key={nt.id}
              className={styles.tile}
              draggable
              onDragStart={e => handleDragStart(e, nt)}
              onClick={() => handleNodeTileClick(nt)}
              title={`اسحب لإضافة ${nt.label}`}
            >
              <span className={styles.tileIcon}>{nt.icon}</span>
              <span className={styles.tileLabel}>{nt.label}</span>
            </div>
          ))}
        </div>
        <div className={styles.hint}>💡 اسحب عنصراً للخريطة لإضافته</div>
      </SbSection>

      {/* Network Stats */}
      <SbSection title="إحصائيات الشبكة">
        <div className={styles.statsGrid}>
          <div className={styles.statBox}>
            <span className={styles.statVal} style={{ color: '#2563eb' }}>{nodes.length}</span>
            <span className={styles.statLbl}>عقدة</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statVal} style={{ color: 'var(--green-d)' }}>{edges.length}</span>
            <span className={styles.statLbl}>طريق</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statVal} style={{ color: 'var(--amber)' }}>
              {edges.filter(e => e.congestion === 'high').length}
            </span>
            <span className={styles.statLbl}>مزدحم</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statVal} style={{ color: 'var(--red)' }}>1</span>
            <span className={styles.statLbl}>مغلق</span>
          </div>
        </div>
      </SbSection>

      {/* Congestion */}
      <SbSection title="كثافة المرور" badge="مباشر">
        <div className={styles.roads}>
          {MOCK_ROAD_CONGESTION.map(r => (
            <CongestionBar key={r.name} {...r}/>
          ))}
        </div>
      </SbSection>

      {/* Weather */}
      <SbSection title="الطقس وتأثيره">
        <div className={styles.weatherRow}>
          <span className={styles.weatherIcon}>☀️</span>
          <div>
            <div className={styles.temp}>32°C</div>
            <div className={styles.cond}>صافٍ — رياح خفيفة</div>
          </div>
          <span className={styles.weatherImpact}>تأثير معتدل</span>
        </div>
      </SbSection>

      {/* Tips */}
      <SbSection title="تلميحات">
        <div className={styles.tips}>
          <div className={styles.tip}>🖱 اسحب عقدة لتحريكها</div>
          <div className={styles.tip}>🔗 اختر "رسم طريق" لربط العقد</div>
          <div className={styles.tip}>🗑 اختر "حذف" ثم اضغط على عنصر</div>
          <div className={styles.tip}>▶ اضغط "تشغيل" لحساب أفضل مسار</div>
          <div className={styles.tip}>🚦 ميزات → الإشارات الذكية</div>
        </div>
      </SbSection>
    </aside>
  );
}
