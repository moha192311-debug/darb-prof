import React, { useState } from 'react';
import { MOCK_USER } from '../../data/mockData';
import styles from './Landing.module.css';

// ─── Mock Auth ───────────────────────────────
function LoginForm({ onLogin, onForgot }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = () => {
    setError('');
    if (!email) { setError('البريد الإلكتروني مطلوب'); return; }
    if (mode !== 'forgot' && !password) { setError('كلمة المرور مطلوبة'); return; }

    setLoading(true);
    setTimeout(() => {
      if (mode === 'forgot') {
        setSuccess('تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني');
        setLoading(false);
        return;
      }
      // Mock: any email/pass works
      onLogin({ ...MOCK_USER, name: name || MOCK_USER.name, email });
    }, 1200);
  };

  if (mode === 'forgot') return (
    <div className={styles.authBox}>
      <h3 className={styles.authTitle}>استعادة كلمة المرور</h3>
      <p className={styles.authSub}>سنرسل رابط الاستعادة على بريدك</p>
      {success && <div className={styles.successMsg}>{success}</div>}
      {!success && <>
        <input className={styles.inp} placeholder="البريد الإلكتروني"
          value={email} onChange={e => setEmail(e.target.value)} type="email" />
        {error && <div className={styles.errorMsg}>{error}</div>}
        <button className={styles.btnPrimary} onClick={handleSubmit} disabled={loading}>
          {loading ? '⏳ جارٍ الإرسال...' : 'إرسال رابط الاستعادة'}
        </button>
      </>}
      <button className={styles.linkBtn} onClick={() => { setMode('login'); setSuccess(''); setError(''); }}>
        ← العودة لتسجيل الدخول
      </button>
    </div>
  );

  return (
    <div className={styles.authBox}>
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}
          onClick={() => { setMode('login'); setError(''); }}>تسجيل الدخول</button>
        <button className={`${styles.tab} ${mode === 'register' ? styles.tabActive : ''}`}
          onClick={() => { setMode('register'); setError(''); }}>حساب جديد</button>
      </div>

      {mode === 'register' && (
        <input className={styles.inp} placeholder="الاسم الكامل"
          value={name} onChange={e => setName(e.target.value)} />
      )}
      <input className={styles.inp} placeholder="البريد الإلكتروني"
        value={email} onChange={e => setEmail(e.target.value)} type="email" />
      <input className={styles.inp} placeholder="كلمة المرور"
        value={password} onChange={e => setPassword(e.target.value)} type="password" />

      {error && <div className={styles.errorMsg}>{error}</div>}

      <button className={styles.btnPrimary} onClick={handleSubmit} disabled={loading}>
        {loading ? '⏳ جارٍ...' : mode === 'login' ? 'دخول' : 'إنشاء حساب'}
      </button>

      <div className={styles.divider}><span>أو</span></div>

      <button className={styles.btnGoogle} onClick={() => {
        setLoading(true);
        setTimeout(() => onLogin({ ...MOCK_USER, email: 'google@example.com' }), 800);
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        تسجيل الدخول بـ Google
      </button>

      {mode === 'login' && (
        <button className={styles.linkBtn} onClick={() => setMode('forgot')}>
          نسيت كلمة المرور؟
        </button>
      )}
    </div>
  );
}

// ─── Feature Card ────────────────────────────
function FeatureCard({ icon, title, desc }) {
  return (
    <div className={styles.featureCard}>
      <div className={styles.featureIcon}>{icon}</div>
      <h4 className={styles.featureTitle}>{title}</h4>
      <p className={styles.featureDesc}>{desc}</p>
    </div>
  );
}

// ─── Stat ────────────────────────────────────
function Stat({ value, label }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statVal}>{value}</div>
      <div className={styles.statLbl}>{label}</div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────
export default function Landing({ onLogin }) {
  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>🛣</div>
          <div>
            <div className={styles.logoText}>دَرْب<em>AI</em></div>
            <div className={styles.logoSub}>ROAD INTELLIGENCE</div>
          </div>
        </div>
        <nav className={styles.nav}>
          <a href="#features" className={styles.navLink}>المميزات</a>
          <a href="#how" className={styles.navLink}>كيف يعمل</a>
          <a href="#login" className={styles.navLink}>تسجيل الدخول</a>
        </nav>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>🤖 مدعوم بالذكاء الاصطناعي</div>
        <h1 className={styles.heroTitle}>
          خطط لشبكتك العمرانية<br />
          <em>بذكاء حقيقي</em>
        </h1>
        <p className={styles.heroSub}>
          دَرْب هو المنصة الأولى عربياً لتصميم وتحليل شبكات الطرق باستخدام خوارزميات الذكاء الاصطناعي.
          صمّم، حلّل، وحسّن مدينتك في دقائق.
        </p>
        <div className={styles.heroStats}>
          <Stat value="3,241" label="مسار مُحسَّن اليوم" />
          <Stat value="18,400" label="دقيقة موفّرة" />
          <Stat value="99.8%" label="دقة الخوارزميات" />
        </div>
        <div className={styles.heroCta}>
          <a href="#login" className={styles.btnHero}>ابدأ مجاناً ←</a>
          <a href="#how" className={styles.btnHeroOutline}>شاهد كيف يعمل</a>
        </div>
      </section>

      {/* Mini map preview */}
      <div className={styles.mapPreview}>
        <svg viewBox="0 0 900 300" className={styles.mapSvg}>
          <rect width="900" height="300" fill="#e8e2d6" rx="16"/>
          {/* Grid */}
          <defs>
            <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(45,90,61,0.06)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="900" height="300" fill="url(#grid)" rx="16"/>
          {/* Roads */}
          <line x1="80" y1="150" x2="820" y2="150" stroke="#d4cfc6" strokeWidth="16" strokeLinecap="round"/>
          <line x1="450" y1="20" x2="450" y2="280" stroke="#d4cfc6" strokeWidth="16" strokeLinecap="round"/>
          <line x1="80" y1="60" x2="820" y2="240" stroke="#d4cfc6" strokeWidth="10" strokeLinecap="round"/>
          {/* Congestion */}
          <line x1="80" y1="150" x2="300" y2="150" stroke="#c0392b" strokeWidth="5" opacity="0.65" strokeLinecap="round"/>
          <line x1="300" y1="150" x2="820" y2="150" stroke="#c87f0a" strokeWidth="5" opacity="0.55" strokeLinecap="round"/>
          <line x1="450" y1="20" x2="450" y2="280" stroke="#2d6a4f" strokeWidth="5" opacity="0.45" strokeLinecap="round"/>
          {/* Best path */}
          <path d="M 220 150 L 450 150 L 450 90 L 580 60"
            stroke="#2d5a3d" strokeWidth="4" fill="none" strokeLinecap="round"
            strokeDasharray="14 7" opacity="0.95"/>
          {/* Nodes */}
          <circle cx="220" cy="150" r="18" fill="white" stroke="#3d7a52" strokeWidth="2.5"/>
          <text x="220" y="157" textAnchor="middle" fontSize="13">🏠</text>
          <circle cx="680" cy="150" r="18" fill="white" stroke="#c0392b" strokeWidth="2.5"/>
          <text x="680" y="157" textAnchor="middle" fontSize="13">🏥</text>
          <circle cx="580" cy="60" r="18" fill="white" stroke="#2563eb" strokeWidth="2.5"/>
          <text x="580" y="67" textAnchor="middle" fontSize="13">🏢</text>
          <circle cx="300" cy="230" r="18" fill="white" stroke="#c87f0a" strokeWidth="2.5"/>
          <text x="300" y="237" textAnchor="middle" fontSize="13">🏫</text>
        </svg>
        <div className={styles.mapBadge}>
          <span className={styles.pulseDot}/>
          🤖 دَرْب AI يحلّل حركة المرور في الوقت الفعلي
        </div>
      </div>

      {/* Features */}
      <section className={styles.features} id="features">
        <h2 className={styles.sectionTitle}>كل ما تحتاجه لتخطيط المدن</h2>
        <div className={styles.featureGrid}>
          <FeatureCard icon="🗺" title="خريطة تفاعلية كاملة"
            desc="ارسم وعدّل شبكة طرق مدينتك بالكامل بواجهة سهلة وسريعة، مع دعم السحب والإفلات." />
          <FeatureCard icon="🧠" title="خوارزميات ذكاء اصطناعي"
            desc="Dijkstra، A*، Bellman-Ford، Floyd-Warshall — اختر الخوارزمية المناسبة لمشروعك." />
          <FeatureCard icon="📊" title="تحليل شامل للمدينة"
            desc="احصل على تقارير تفصيلية عن كثافة الشبكة والنقاط الحرجة ومقترحات التحسين." />
          <FeatureCard icon="⚡" title="أقصر وأفضل مسار"
            desc="احسب أقصر مسار بين أي نقطتين في ثوانٍ مع مراعاة الازدحام والأوزان." />
          <FeatureCard icon="🏙" title="توزيع أمثل للمدينة"
            desc="خوارزميات التوزيع تضمن وصول الخدمات لجميع أجزاء المدينة بكفاءة قصوى." />
          <FeatureCard icon="🔮" title="اقتراح طرق جديدة"
            desc="يقترح النظام تلقائياً طرقاً جديدة بناءً على تحليل أنماط الحركة والفجوات في الشبكة." />
        </div>
      </section>

      {/* How it works */}
      <section className={styles.howSection} id="how">
        <h2 className={styles.sectionTitle}>كيف يعمل دَرْب؟</h2>
        <div className={styles.steps}>
          {[
            { n: '01', title: 'صمّم شبكتك', desc: 'أضف العقد (منازل، مستشفيات، مدارس...) وارسم الطرق بينها' },
            { n: '02', title: 'اختر الخوارزمية', desc: 'حدد الخوارزمية المناسبة بحسب احتياجك — سرعة أم دقة' },
            { n: '03', title: 'شغّل التحليل', desc: 'في ثوانٍ تحصل على أفضل مسار مع تصوير بياني تفاعلي' },
            { n: '04', title: 'احفظ وشارك', desc: 'صدّر مشروعك أو احفظه وعدّل عليه لاحقاً' },
          ].map(s => (
            <div key={s.n} className={styles.step}>
              <div className={styles.stepN}>{s.n}</div>
              <h4 className={styles.stepTitle}>{s.title}</h4>
              <p className={styles.stepDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Login section */}
      <section className={styles.loginSection} id="login">
        <div className={styles.loginWrap}>
          <div className={styles.loginLeft}>
            <h2 className={styles.loginTitle}>ابدأ رحلتك مع دَرْب</h2>
            <p className={styles.loginSub}>
              انضم لآلاف المهندسين والمخططين العمرانيين الذين يستخدمون دَرْب لبناء مدن أذكى.
            </p>
            <div className={styles.loginBullets}>
              {['✓ مجاني للأفراد', '✓ لا حاجة لبطاقة ائتمان', '✓ واجهة عربية كاملة', '✓ دعم فني سريع'].map(b => (
                <div key={b} className={styles.bullet}>{b}</div>
              ))}
            </div>
          </div>
          <LoginForm onLogin={onLogin} />
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.logo} style={{ justifyContent: 'center' }}>
          <div className={styles.logoMark}>🛣</div>
          <div className={styles.logoText}>دَرْب<em>AI</em></div>
        </div>
        <p className={styles.footerText}>© 2025 دَرْب AI — ذكاء اصطناعي لطرق أذكى</p>
      </footer>
    </div>
  );
}
