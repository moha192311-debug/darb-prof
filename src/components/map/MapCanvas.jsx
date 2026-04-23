import React, { useRef, useState, useEffect, useCallback } from 'react';
import styles from './MapCanvas.module.css';
import { NODE_TYPES } from '../../data/mockData';
import SignalOverlay from '../signals/SignalOverlay';

const CONGESTION_COLORS = { high: '#c0392b', medium: '#c87f0a', low: '#2d6a4f' };

function getNodeIcon(type) {
  return NODE_TYPES.find(t => t.id === type)?.icon || '📍';
}

export default function MapCanvas({
  nodes, edges, activeTool, zoom,
  selectedNode, setSelectedNode,
  selectedEdge, setSelectedEdge,
  algoResult, isRunning,
  onMoveNode, onAddNode, onDeleteNode, onDeleteEdge, onAddEdge,
  showToast, showSignals,
}) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [drawingFrom, setDrawingFrom] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef(null);

  const scale = zoom / 100;

  const svgCoords = useCallback((e) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - pan.x) / scale,
      y: (e.clientY - rect.top - pan.y) / scale,
    };
  }, [pan, scale]);

  const handleDrop = (e) => {
    e.preventDefault();
    const typeData = e.dataTransfer.getData('nodeType');
    if (!typeData) return;
    const nodeType = JSON.parse(typeData);
    const coords = svgCoords(e);
    onAddNode(nodeType, coords.x, coords.y);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    const coords = svgCoords(e);

    if (activeTool === 'move') {
      const clickedNode = nodes.find(n => Math.hypot(n.x - coords.x, n.y - coords.y) < 22);
      if (clickedNode) {
        setSelectedNode(clickedNode.id);
        setSelectedEdge(null);
        setDragging(clickedNode.id);
      } else {
        setSelectedNode(null);
        setSelectedEdge(null);
        setIsPanning(true);
        panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      }
    }

    if (activeTool === 'line') {
      const clickedNode = nodes.find(n => Math.hypot(n.x - coords.x, n.y - coords.y) < 22);
      if (clickedNode) {
        if (!drawingFrom) {
          setDrawingFrom(clickedNode.id);
          showToast(`🔗 اختر نقطة النهاية للطريق من ${clickedNode.label}`);
        } else {
          if (drawingFrom !== clickedNode.id) {
            onAddEdge(drawingFrom, clickedNode.id, +(1 + Math.random() * 5).toFixed(1));
          }
          setDrawingFrom(null);
        }
      }
    }

    if (activeTool === 'delete') {
      const clickedNode = nodes.find(n => Math.hypot(n.x - coords.x, n.y - coords.y) < 22);
      if (clickedNode) { onDeleteNode(clickedNode.id); return; }
      const clickedEdge = findEdgeAt(coords, nodes, edges);
      if (clickedEdge) { onDeleteEdge(clickedEdge.id); }
    }

    if (activeTool === 'node') {
      const coords2 = svgCoords(e);
      // place a generic node at click position - uses first node type
      onAddNode(NODE_TYPES[0], coords2.x, coords2.y);
    }
  };

  const handleMouseMove = (e) => {
    const coords = svgCoords(e);
    setMousePos(coords);
    if (dragging) { onMoveNode(dragging, coords.x, coords.y); }
    if (isPanning && panStart.current) {
      setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setIsPanning(false);
    panStart.current = null;
  };

  const handleNodeClick = (nodeId, e) => {
    e.stopPropagation();
    if (activeTool === 'delete') { onDeleteNode(nodeId); return; }
    setSelectedNode(prev => prev === nodeId ? null : nodeId);
    setSelectedEdge(null);
  };

  const handleEdgeClick = (edgeId, e) => {
    e.stopPropagation();
    if (activeTool === 'delete') { onDeleteEdge(edgeId); return; }
    setSelectedEdge(prev => prev === edgeId ? null : edgeId);
    setSelectedNode(null);
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') { setDrawingFrom(null); setSelectedNode(null); setSelectedEdge(null); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Best path edges
  const pathEdges = new Set();
  if (algoResult?.path) {
    for (let i = 0; i < algoResult.path.length - 1; i++) {
      const a = algoResult.path[i], b = algoResult.path[i + 1];
      pathEdges.add(`${a}${b}`); pathEdges.add(`${b}${a}`);
    }
  }

  const selectedNodeData = nodes.find(n => n.id === selectedNode);

  return (
    <div className={styles.mapArea}
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className={styles.grid}/>
      <div className={styles.overlay}/>

      <svg
        ref={svgRef}
        className={styles.svg}
        style={{ cursor: activeTool === 'move' ? (dragging ? 'grabbing' : 'grab') : 'crosshair' }}
        onMouseDown={handleMouseDown}
      >
        <g transform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
          {/* Edges */}
          {edges.map(edge => {
            const from = nodes.find(n => n.id === edge.from);
            const to = nodes.find(n => n.id === edge.to);
            if (!from || !to) return null;
            const isPath = pathEdges.has(edge.id);
            const isSelected = selectedEdge === edge.id;
            const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
            return (
              <g key={edge.id} onClick={e => handleEdgeClick(edge.id, e)} style={{ cursor: 'pointer' }}>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="transparent" strokeWidth="16"/>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#d4cfc6" strokeWidth="14" strokeLinecap="round"/>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke={CONGESTION_COLORS[edge.congestion] || '#d4cfc6'}
                  strokeWidth="5" opacity="0.6" strokeLinecap="round"/>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke="#f0ece3" strokeWidth="1.5" strokeDasharray="16 12" opacity="0.5"/>
                {isPath && (
                  <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                    stroke="#2d5a3d" strokeWidth="5" fill="none" strokeLinecap="round"
                    strokeDasharray="14 7" opacity="0.95"/>
                )}
                {isSelected && (
                  <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                    stroke="#2563eb" strokeWidth="3" strokeDasharray="6 4" opacity="0.8"/>
                )}
                <rect x={mx - 25} y={my - 11} width="50" height="18" rx="5"
                  fill="white" stroke="#a8c9b0" strokeWidth="1" opacity="0.9"/>
                <text x={mx} y={my + 3} textAnchor="middle" fontSize="9"
                  fill={isPath ? '#2d5a3d' : '#7a7a72'} fontWeight="700" fontFamily="monospace">
                  {edge.weight.toFixed(1)} كم
                </text>
              </g>
            );
          })}

          {/* Drawing preview */}
          {drawingFrom && (() => {
            const from = nodes.find(n => n.id === drawingFrom);
            if (!from) return null;
            return (
              <line x1={from.x} y1={from.y} x2={mousePos.x} y2={mousePos.y}
                stroke="#2563eb" strokeWidth="3" strokeDasharray="8 5"
                opacity="0.7" strokeLinecap="round" style={{ pointerEvents: 'none' }}/>
            );
          })()}

          {/* Smart Traffic Signals overlay */}
          <SignalOverlay show={showSignals} />

          {/* Nodes */}
          {nodes.map(node => {
            const isSelected = selectedNode === node.id;
            const isInPath = algoResult?.path?.includes(node.id);
            return (
              <g key={node.id}
                onClick={e => handleNodeClick(node.id, e)}
                style={{ cursor: activeTool === 'move' ? 'grab' : 'pointer' }}
                className={styles.nodeGroup}
              >
                {isSelected && (
                  <circle cx={node.x} cy={node.y} r="34"
                    fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="6 3" opacity="0.7"/>
                )}
                {isInPath && (
                  <circle cx={node.x} cy={node.y} r="32"
                    fill="none" stroke="#2d5a3d" strokeWidth="2" opacity="0.3"/>
                )}
                <circle cx={node.x + 2} cy={node.y + 3} r="21" fill="rgba(0,0,0,0.1)"/>
                <circle cx={node.x} cy={node.y} r="21"
                  fill="white" stroke={node.color} strokeWidth="2.5"
                  className={isSelected ? styles.nodeSelected : ''}/>
                <text x={node.x} y={node.y + 6} textAnchor="middle" fontSize="16">
                  {getNodeIcon(node.type)}
                </text>
                <text x={node.x} y={node.y + 38} textAnchor="middle"
                  fontSize="10" fill={node.color} fontWeight="700" fontFamily="monospace">
                  {node.id}
                </text>
                <text x={node.x} y={node.y + 52} textAnchor="middle"
                  fontSize="9" fill="#7a7a72" fontWeight="600">
                  {node.label}
                </text>
              </g>
            );
          })}

          {/* Traffic zone labels */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x="80" y="220" width="80" height="20" rx="5" fill="#fdf0ee" stroke="#c0392b" strokeWidth="1.2" opacity="0.9"/>
            <text x="120" y="234" textAnchor="middle" fontSize="9" fill="#c0392b" fontWeight="700" fontFamily="monospace">⚠ زحمة</text>
            <rect x="440" y="380" width="80" height="20" rx="5" fill="#eaf3ec" stroke="#2d6a4f" strokeWidth="1.2" opacity="0.9"/>
            <text x="480" y="394" textAnchor="middle" fontSize="9" fill="#2d6a4f" fontWeight="700" fontFamily="monospace">✓ سالك</text>
          </g>
        </g>
      </svg>

      {/* AI Banner */}
      <div className={`${styles.aiBanner} ${isRunning ? styles.aiBannerRunning : ''}`}>
        <span className={styles.pulseDot}/>
        {isRunning ? '⏳ جارٍ حساب أفضل مسار...' : '🤖 دَرْب AI يحلّل حركة المرور في الوقت الفعلي'}
      </div>

      {/* Node popup */}
      {selectedNodeData && (
        <div className={styles.nodePopup}>
          <button className={styles.popupClose} onClick={() => setSelectedNode(null)}>✕</button>
          <div className={styles.popupTitle}>{selectedNodeData.label}</div>
          <span className={styles.popupBadge} style={{ background: selectedNodeData.color + '22', color: selectedNodeData.color }}>
            {getNodeIcon(selectedNodeData.type)} {selectedNodeData.type}
          </span>
          <div className={styles.popupStat}><span>المعرّف</span><span>{selectedNodeData.id}</span></div>
          <div className={styles.popupStat}><span>الموقع</span><span>{Math.round(selectedNodeData.x)}, {Math.round(selectedNodeData.y)}</span></div>
          <div className={styles.popupStat}><span>الطرق المتصلة</span><span>{edges.filter(e => e.from === selectedNodeData.id || e.to === selectedNodeData.id).length}</span></div>
          <button className={styles.popupDelete} onClick={() => onDeleteNode(selectedNodeData.id)}>🗑 حذف العقدة</button>
        </div>
      )}

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendTitle}>مفتاح الخريطة</div>
        {[
          { color: 'var(--green-d)', label: 'سالك' },
          { color: 'var(--amber)',   label: 'معتدل' },
          { color: 'var(--red)',     label: 'مزدحم' },
        ].map(l => (
          <div key={l.label} className={styles.legendRow}>
            <div className={styles.legLine} style={{ background: l.color }}/>{l.label}
          </div>
        ))}
        <div className={styles.legendRow}><div className={styles.legDash}/>أفضل مسار</div>
      </div>

      {/* Map controls */}
      <div className={styles.mapCtrls}>
        <button className={styles.ctrlBtn} title="تكبير" onClick={() => {}}>+</button>
        <button className={styles.ctrlBtn} title="إعادة ضبط" onClick={() => setPan({ x: 0, y: 0 })}>⟳</button>
        <button className={styles.ctrlBtn} title="موقعي">📍</button>
        <button className={styles.ctrlBtn} title="قمر صناعي">🛰</button>
      </div>

      {/* Minimap */}
      <div className={styles.minimap}>
        <svg viewBox="0 0 700 500">
          <rect width="700" height="500" fill="#e8e2d6"/>
          {edges.map(edge => {
            const from = nodes.find(n => n.id === edge.from);
            const to = nodes.find(n => n.id === edge.to);
            if (!from || !to) return null;
            return <line key={edge.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#c0c0b8" strokeWidth="6"/>;
          })}
          {nodes.map(n => <circle key={n.id} cx={n.x} cy={n.y} r="9" fill={n.color}/>)}
          {algoResult?.path && algoResult.path.slice(0, -1).map((id, i) => {
            const from = nodes.find(n => n.id === id);
            const to = nodes.find(n => n.id === algoResult.path[i + 1]);
            if (!from || !to) return null;
            return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#2d5a3d" strokeWidth="5" strokeDasharray="10 5"/>;
          })}
        </svg>
      </div>

      {/* Tool indicator */}
      <div className={styles.toolIndicator}>
        {activeTool === 'move'   && '🖱 وضع التحريك'}
        {activeTool === 'delete' && '🗑 وضع الحذف — انقر على عنصر لحذفه'}
        {activeTool === 'line'   && (drawingFrom ? '🔗 اختر نقطة النهاية' : '🔗 انقر على عقدة لبدء الرسم')}
        {activeTool === 'node'   && '📍 انقر في الخريطة لإضافة عقدة'}
        {activeTool === 'circle' && '⭕ ارسم دائرة تأثير'}
        {activeTool === 'signal' && '🚦 انقر لإضافة إشارة مرورية'}
        {activeTool === 'hazard' && '⚠️ انقر لتحديد منطقة حادث'}
        {activeTool === 'block'  && '🚧 انقر لإغلاق طريق'}
      </div>

      {/* Scrollbar */}
      <div className={styles.scrollBar}>
        <div className={styles.scrollTrack}>
          <div className={styles.scrollThumb} style={{ marginLeft: `${15 + (pan.x / 5)}%` }}/>
        </div>
      </div>
    </div>
  );
}

function findEdgeAt(pt, nodes, edges) {
  for (const edge of edges) {
    const from = nodes.find(n => n.id === edge.from);
    const to = nodes.find(n => n.id === edge.to);
    if (!from || !to) continue;
    const d = pointToSegmentDist(pt, from, to);
    if (d < 10) return edge;
  }
  return null;
}

function pointToSegmentDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
