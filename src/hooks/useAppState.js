import { useState, useCallback, useRef } from 'react';
import { DEFAULT_NODES, DEFAULT_EDGES, runDijkstra, runAStar, analyzeCity } from '../data/mockData';

export function useAppState() {
  // Auth
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('landing');

  // File management
  const [currentFile, setCurrentFile] = useState({ name: 'مشروع جديد', saved: false });
  const [fileHistory, setFileHistory] = useState([]);

  // Canvas state
  const [nodes, setNodes] = useState(DEFAULT_NODES);
  const [edges, setEdges] = useState(DEFAULT_EDGES);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [activeTool, setActiveTool] = useState('move');
  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Drawing state
  const [drawingEdge, setDrawingEdge] = useState(null);

  // Algorithm state
  const [selectedAlgo, setSelectedAlgo] = useState('dijkstra');
  const [algoResult, setAlgoResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  // UI state
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [rightPanel, setRightPanel] = useState('algorithm');
  const toastTimer = useRef(null);

  // Toast
  const showToast = useCallback((msg, type = 'default') => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  // Zoom
  const changeZoom = useCallback((delta) => {
    setZoom(z => Math.min(200, Math.max(30, z + delta)));
  }, []);

  // File actions
  const newFile = useCallback(() => {
    setNodes(DEFAULT_NODES);
    setEdges(DEFAULT_EDGES);
    setAlgoResult(null);
    setSelectedNode(null);
    setCurrentFile({ name: 'مشروع جديد', saved: false });
    showToast('📄 تم إنشاء مشروع جديد');
  }, [showToast]);

  const saveFile = useCallback((name) => {
    const saved = { name: name || currentFile.name, nodes, edges, ts: Date.now() };
    setFileHistory(h => [saved, ...h.slice(0, 9)]);
    setCurrentFile(f => ({ ...f, name: name || f.name, saved: true }));
    showToast(`💾 تم الحفظ: ${saved.name}`);
  }, [currentFile.name, nodes, edges, showToast]);

  const loadFile = useCallback((saved) => {
    setNodes(saved.nodes);
    setEdges(saved.edges);
    setCurrentFile({ name: saved.name, saved: true });
    setAlgoResult(null);
    showToast(`📂 تم تحميل: ${saved.name}`);
  }, [showToast]);

  // Node actions
  const addNode = useCallback((type, x, y) => {
    const id = 'N' + Date.now().toString(36).toUpperCase().slice(-3);
    const newNode = { id, type: type.id, label: type.label, x, y, color: type.color };
    setNodes(n => [...n, newNode]);
    showToast(`➕ تمت إضافة: ${type.label}`);
    return newNode;
  }, [showToast]);

  const deleteNode = useCallback((nodeId) => {
    setNodes(n => n.filter(nd => nd.id !== nodeId));
    setEdges(e => e.filter(ed => ed.from !== nodeId && ed.to !== nodeId));
    setSelectedNode(null);
    showToast('🗑 تم حذف العقدة');
  }, [showToast]);

  const moveNode = useCallback((nodeId, x, y) => {
    setNodes(n => n.map(nd => nd.id === nodeId ? { ...nd, x, y } : nd));
    setCurrentFile(f => ({ ...f, saved: false }));
  }, []);

  // Edge actions
  const addEdge = useCallback((from, to, weight = 1.0) => {
    const exists = edges.find(e =>
      (e.from === from && e.to === to) || (e.from === to && e.to === from)
    );
    if (exists || from === to) return;
    const id = `${from}${to}`;
    const congestions = ['low', 'medium', 'high'];
    const congestion = congestions[Math.floor(Math.random() * 3)];
    setEdges(e => [...e, { id, from, to, weight: +weight.toFixed(1), congestion }]);
    showToast(`🔗 تم ربط العقد: ${from} ↔ ${to}`);
  }, [edges, showToast]);

  const deleteEdge = useCallback((edgeId) => {
    setEdges(e => e.filter(ed => ed.id !== edgeId));
    setSelectedEdge(null);
    showToast('🗑 تم حذف الطريق');
  }, [showToast]);

  // Run algorithm
  const runAlgorithm = useCallback((startId, endId, priority) => {
    if (!startId || !endId) { showToast('❌ اختر نقطة البداية والنهاية'); return; }
    if (startId === endId)  { showToast('❌ البداية والنهاية متطابقتان'); return; }
    setIsRunning(true);
    setAlgoResult(null);
    setTimeout(() => {
      let result;
      try {
        if (selectedAlgo === 'astar') {
          result = runAStar(nodes, edges, startId, endId);
        } else {
          result = runDijkstra(nodes, edges, startId, endId);
        }
        if (!isFinite(result.distance)) {
          showToast('❌ لا يوجد مسار بين هذين الموقعين');
          setIsRunning(false);
          return;
        }
        setAlgoResult({ ...result, algo: selectedAlgo, startId, endId, priority });
        showToast(`✓ ${selectedAlgo} اكتمل — ${result.distance.toFixed(1)} كم`);
      } catch (e) {
        showToast('❌ خطأ في تشغيل الخوارزمية');
      }
      setIsRunning(false);
    }, 900);
  }, [nodes, edges, selectedAlgo, showToast]);

  // City analysis
  const getCityAnalysis = useCallback(() => analyzeCity(nodes, edges), [nodes, edges]);

  return {
    user, setUser, page, setPage,
    currentFile, fileHistory, newFile, saveFile, loadFile,
    nodes, edges, selectedNode, setSelectedNode,
    selectedEdge, setSelectedEdge,
    activeTool, setActiveTool,
    zoom, changeZoom, pan, setPan,
    drawingEdge, setDrawingEdge,
    addNode, deleteNode, moveNode, addEdge, deleteEdge,
    selectedAlgo, setSelectedAlgo, algoResult, isRunning, runAlgorithm,
    getCityAnalysis,
    toast, showToast, modal, setModal, rightPanel, setRightPanel,
  };
}
