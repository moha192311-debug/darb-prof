import React, { useState, useEffect, useRef } from 'react';
import styles from './VoiceAssistant.module.css';

const VOICE_RESPONSES = [
  'جارٍ حساب أفضل مسار لك...',
  'الطريق الأسرع الآن هو الدائري الإقليمي، يوفر لك 8 دقائق.',
  'تنبيه: ازدحام شديد على طريق النيل. أقترح طريقاً بديلاً.',
  'وصلت! أقرب موقف سيارات يبعد 300 متر عن يمينك.',
  'الطقس صافٍ، لا تأثير على حركة المرور اليوم.',
  'تم تحديث مسارك تلقائياً بسبب حادث على الطريق الأصلي.',
];

const QUICK_CMDS = [
  'أسرع طريق للمنزل',
  'كثافة المرور الآن',
  'أقرب محطة وقود',
  'موعد أفضل للسفر',
];

export default function VoiceAssistant({ onClose }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [pulse, setPulse] = useState(false);
  const timerRef = useRef(null);

  const startListening = () => {
    setIsListening(true);
    setPulse(true);
    setTranscript('');
    setResponse('');
    // Simulate voice recognition
    timerRef.current = setTimeout(() => {
      setTranscript('أعطني أسرع طريق للمكتب');
      setIsListening(false);
      setPulse(false);
      setTimeout(() => {
        setResponse(VOICE_RESPONSES[Math.floor(Math.random() * VOICE_RESPONSES.length)]);
      }, 600);
    }, 2200);
  };

  const handleQuick = (cmd) => {
    setTranscript(cmd);
    setResponse('');
    setTimeout(() => {
      setResponse(VOICE_RESPONSES[Math.floor(Math.random() * VOICE_RESPONSES.length)]);
    }, 800);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.title}>🎙 المساعد الصوتي</div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.body}>
          {/* Mic visualizer */}
          <div className={styles.micWrap}>
            <div className={`${styles.micRing} ${pulse ? styles.micRingPulse : ''}`}>
              <div className={`${styles.micRing2} ${pulse ? styles.micRing2Pulse : ''}`}>
                <button
                  className={`${styles.micBtn} ${isListening ? styles.micBtnActive : ''}`}
                  onClick={startListening}
                >
                  🎙
                </button>
              </div>
            </div>
          </div>

          <div className={styles.status}>
            {isListening ? '🔴 جارٍ الاستماع...' : transcript ? '✓ تم التعرف على الأمر' : 'اضغط للتحدث'}
          </div>

          {transcript && (
            <div className={styles.transcript}>
              <span className={styles.transcriptLabel}>أنت قلت:</span>
              <span className={styles.transcriptText}>"{transcript}"</span>
            </div>
          )}

          {response && (
            <div className={styles.response}>
              <span className={styles.responseIcon}>🤖</span>
              <span className={styles.responseText}>{response}</span>
            </div>
          )}

          <div className={styles.quickCmds}>
            <div className={styles.quickLabel}>أوامر سريعة</div>
            {QUICK_CMDS.map(cmd => (
              <button key={cmd} className={styles.quickBtn} onClick={() => handleQuick(cmd)}>
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
