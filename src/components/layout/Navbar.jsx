import React, { useState } from 'react';
import styles from './Navbar.module.css';
import { SAVED_PROJECTS } from '../../data/mockData';

const TOOLS = [
  { id: 'move',   label: 'تحريك',    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3"/></svg> },
  { id: 'delete', label: 'حذف',      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/></svg> },
  { sep: true },
  { id: 'line',   label: 'رسم طريق', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="19" x2="19" y2="5"/></svg> },
  { id: 'node',   label: 'عقدة',     icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="4" r="2"/><circle cx="20" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/></svg> },
  { sep: true },
  { id: 'signal', label: 'إشارات',   icon: '🚦' },
  { id: 'hazard', label: 'حادث',     icon: '⚠️' },
  { id: 'block',  label: 'إغلاق',    icon: '🚧' },
];

export default function Navbar({
  activeTool, setActiveTool, zoom, changeZoom, onRun,
  currentFile, user, onNewFile, onSaveAs, onLogout, showToast,
  onOpenFleet, onOpenParking, onOpenGamification, onOpenVoice,
  onOpenDecision, showSignals, setShowSignals,
}) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [featMenuOpen, setFeatMenuOpen] = useState(false);
  const [homeMenuOpen, setHomeMenuOpen] = useState(false);

  const closeAll = () => { setFileMenuOpen(false); setFeatMenuOpen(false); setHomeMenuOpen(false); };

  return (
    <nav className={styles.nav}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoMark}>🛣</div>
        <div>
          <div className={styles.logoText}>دَرْب<em>AI</em></div>
          <div className={styles.logoSub}>ROAD INTELLIGENCE</div>
        </div>
      </div>

      {/* File menu */}
      <div className={styles.menuGroup}>
        <div className={styles.menuWrap}>
          <button className={`${styles.menuBtn} ${fileMenuOpen ? styles.menuBtnActive : ''}`}
            onClick={() => { setFileMenuOpen(o => !o); setFeatMenuOpen(false); setHomeMenuOpen(false); }}>
            📁 ملف
          </button>
          {fileMenuOpen && (
            <div className={styles.dropdown} onClick={closeAll}>
              <button className={styles.ddItem} onClick={onNewFile}>
                <span>📄</span> جديد <kbd>Ctrl+N</kbd>
              </button>
              <button className={styles.ddItem} onClick={() => onSaveAs('حفظ سريع')}>
                <span>💾</span> حفظ <kbd>Ctrl+S</kbd>
              </button>
              <button className={styles.ddItem} onClick={() => onSaveAs()}>
                <span>💾</span> حفظ باسم...
              </button>
              <div className={styles.ddSep}/>
              <div className={styles.ddLabel}>المشاريع المحفوظة</div>
              {SAVED_PROJECTS.map(p => (
                <button key={p.id} className={styles.ddItem} onClick={() => showToast(`📂 تحميل: ${p.name}`)}>
                  <span>🗂</span>
                  <span className={styles.ddProjectName}>{p.name}</span>
                  <span className={styles.ddProjectMeta}>{p.nodes} عقدة · {p.updated}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Features menu */}
        <div className={styles.menuWrap}>
          <button className={`${styles.menuBtn} ${featMenuOpen ? styles.menuBtnActive : ''}`}
            onClick={() => { setFeatMenuOpen(o => !o); setFileMenuOpen(false); setHomeMenuOpen(false); }}>
            ⚡ المميزات
          </button>
          {featMenuOpen && (
            <div className={styles.dropdown} onClick={closeAll}>
              <button className={styles.ddItem} onClick={() => { onOpenDecision(); }}>
                <span>🧠</span> محرك القرار الذكي
              </button>
              <button className={styles.ddItem} onClick={() => { onOpenFleet(); }}>
                <span>🚛</span> إدارة الأسطول
              </button>
              <button className={styles.ddItem} onClick={() => { onOpenParking(); }}>
                <span>🅿</span> مواقف ذكية
              </button>
              <button className={styles.ddItem} onClick={() => { onOpenGamification(); }}>
                <span>🏆</span> نظام المكافآت
              </button>
              <button className={styles.ddItem} onClick={() => { onOpenVoice(); }}>
                <span>🎙</span> المساعد الصوتي
              </button>
              <div className={styles.ddSep}/>
              <button className={styles.ddItem} onClick={() => { setShowSignals(s => !s); showToast(showSignals ? '🚦 أُخفيت الإشارات' : '🚦 الإشارات الذكية مفعّلة'); }}>
                <span>🚦</span> {showSignals ? 'إخفاء الإشارات' : 'الإشارات الذكية'}
              </button>
            </div>
          )}
        </div>

        <div className={styles.menuWrap}>
          <button className={`${styles.menuBtn} ${homeMenuOpen ? styles.menuBtnActive : ''}`}
            onClick={() => { setHomeMenuOpen(o => !o); setFileMenuOpen(false); setFeatMenuOpen(false); }}>
            🏠 الرئيسية
          </button>
          {homeMenuOpen && (
            <div className={styles.dropdown} onClick={closeAll}>
              <button className={styles.ddItem} onClick={() => showToast('📊 عرض الإحصائيات')}>
                <span>📊</span> إحصائيات الشبكة
              </button>
              <button className={styles.ddItem} onClick={() => showToast('🔄 تحديث البيانات')}>
                <span>🔄</span> تحديث البيانات
              </button>
              <div className={styles.ddSep}/>
              <button className={styles.ddItem} onClick={onLogout}>
                <span>🚪</span> تسجيل الخروج
              </button>
            </div>
          )}
        </div>

        <span className={styles.fileName}>
          {currentFile.name}
          {!currentFile.saved && <span className={styles.unsaved}>●</span>}
        </span>
      </div>

      {/* Tools */}
      <div className={styles.toolbar}>
        {TOOLS.map((t, i) => t.sep
          ? <div key={i} className={styles.sep}/>
          : (
            <button key={t.id}
              className={`${styles.toolBtn} ${activeTool === t.id ? styles.toolActive : ''}`}
              onClick={() => { setActiveTool(t.id); showToast('أداة: ' + t.label); }}
              title={t.label}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          )
        )}
      </div>

      {/* Right: zoom + run + user */}
      <div className={styles.right}>
        <div className={styles.zoomPill}>
          <button onClick={() => changeZoom(-15)}>−</button>
          <span>{zoom}%</span>
          <button onClick={() => changeZoom(15)}>+</button>
        </div>

        {/* Quick feature buttons */}
        <button className={styles.featBtn} onClick={onOpenVoice} title="المساعد الصوتي">🎙</button>
        <button className={styles.featBtn} onClick={onOpenDecision} title="محرك القرار">🧠</button>
        <button className={styles.featBtn} onClick={onOpenFleet} title="إدارة الأسطول">🚛</button>

        <button className={styles.btnRun} onClick={onRun}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          تشغيل
        </button>

        {user && (
          <div className={styles.userBadge} title={user.email}>
            <span>{user.avatar}</span>
            <div>
              <div className={styles.userName}>{user.name.split(' ')[0]}</div>
              <div className={styles.userPoints}>⭐ {user.points}</div>
            </div>
          </div>
        )}
      </div>

      {/* Backdrop */}
      {(fileMenuOpen || featMenuOpen || homeMenuOpen) && (
        <div className={styles.backdrop} onClick={closeAll}/>
      )}
    </nav>
  );
}
