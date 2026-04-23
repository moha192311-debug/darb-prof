import React, { useState } from 'react';
import { useAppState } from './hooks/useAppState';
import Landing from './components/landing/Landing';
import Navbar from './components/layout/Navbar';
import LeftSidebar from './components/sidebar/LeftSidebar';
import RightSidebar from './components/sidebar/RightSidebar';
import MapCanvas from './components/map/MapCanvas';
import {
  RunModal, SaveAsModal, NewFileModal,
  AnalysisModal, Toast, Ticker
} from './components/modals/Modals';
import FleetPanel from './components/fleet/FleetPanel';
import ParkingPanel from './components/parking/ParkingPanel';
import GamificationPanel from './components/gamification/GamificationPanel';
import VoiceAssistant from './components/voice/VoiceAssistant';
import DecisionEngine from './components/decision/DecisionEngine';
import { MOCK_TRAFFIC_EVENTS } from './data/mockData';
import styles from './App.module.css';

export default function App() {
  const state = useAppState();
  const {
    user, setUser, page, setPage,
    currentFile, fileHistory, newFile, saveFile, loadFile,
    nodes, edges,
    selectedNode, setSelectedNode,
    selectedEdge, setSelectedEdge,
    activeTool, setActiveTool,
    zoom, changeZoom,
    drawingEdge, setDrawingEdge,
    addNode, deleteNode, moveNode, addEdge, deleteEdge,
    selectedAlgo, setSelectedAlgo,
    algoResult, isRunning, runAlgorithm,
    getCityAnalysis,
    toast, showToast,
    modal, setModal,
    rightPanel, setRightPanel,
  } = state;

  // ── Auth ──
  const handleLogin = (userData) => {
    setUser(userData);
    setPage('app');
    showToast(`👋 أهلاً ${userData.name.split(' ')[0]}!`);
  };
  const handleLogout = () => { setUser(null); setPage('landing'); };

  // ── Modal data ──
  const [modalData, setModalData] = React.useState(null);
  const openRunModal  = () => setModal('run');
  const openSaveAs    = (name) => { setModalData({ name }); setModal('saveAs'); };
  const openNewFile   = () => setModal('newFile');
  const openAnalysis  = () => { setModalData(getCityAnalysis()); setModal('analysis'); };
  const closeModal    = () => { setModal(null); setModalData(null); };

  // ── Feature panels state ──
  const [showFleet,        setShowFleet]        = useState(false);
  const [showParking,      setShowParking]      = useState(false);
  const [showGamification, setShowGamification] = useState(false);
  const [showVoice,        setShowVoice]        = useState(false);
  const [showDecision,     setShowDecision]     = useState(false);
  const [showSignals,      setShowSignals]      = useState(false);

  // Run from right sidebar
  const handleRightRun = (start, end, priority) => {
    runAlgorithm(start, end, priority);
  };

  // ── Landing page ──
  if (page === 'landing') {
    return <Landing onLogin={handleLogin} />;
  }

  // ── Main app ──
  return (
    <div className={styles.appRoot}>
      {/* Navbar */}
      <Navbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        zoom={zoom}
        changeZoom={changeZoom}
        onRun={openRunModal}
        currentFile={currentFile}
        user={user}
        onNewFile={openNewFile}
        onSaveAs={openSaveAs}
        onLogout={handleLogout}
        showToast={showToast}
        onOpenFleet={()        => setShowFleet(true)}
        onOpenParking={()      => setShowParking(true)}
        onOpenGamification={() => setShowGamification(true)}
        onOpenVoice={()        => setShowVoice(true)}
        onOpenDecision={()     => setShowDecision(true)}
        showSignals={showSignals}
        setShowSignals={setShowSignals}
      />

      {/* Main layout */}
      <div className={styles.main}>
        {/* Left sidebar */}
        <LeftSidebar
          nodes={nodes}
          edges={edges}
          onAddNode={addNode}
          activeTool={activeTool}
          showToast={showToast}
          onOpenParking={() => setShowParking(true)}
          onOpenDecision={() => setShowDecision(true)}
        />

        {/* Map canvas */}
        <MapCanvas
          nodes={nodes}
          edges={edges}
          activeTool={activeTool}
          zoom={zoom}
          selectedNode={selectedNode}
          setSelectedNode={setSelectedNode}
          selectedEdge={selectedEdge}
          setSelectedEdge={setSelectedEdge}
          algoResult={algoResult}
          isRunning={isRunning}
          onMoveNode={moveNode}
          onAddNode={addNode}
          onDeleteNode={deleteNode}
          onDeleteEdge={deleteEdge}
          onAddEdge={addEdge}
          showToast={showToast}
          showSignals={showSignals}
        />

        {/* Right sidebar */}
        <RightSidebar
          selectedAlgo={selectedAlgo}
          setSelectedAlgo={setSelectedAlgo}
          algoResult={algoResult}
          isRunning={isRunning}
          nodes={nodes}
          edges={edges}
          onRunModal={handleRightRun}
          rightPanel={rightPanel}
          setRightPanel={setRightPanel}
          getCityAnalysis={getCityAnalysis}
          onOpenGamification={() => setShowGamification(true)}
          onOpenDecision={() => setShowDecision(true)}
        />
      </div>

      {/* Ticker */}
      <Ticker events={MOCK_TRAFFIC_EVENTS} />

      {/* ── Core Modals ── */}
      {modal === 'run' && (
        <RunModal nodes={nodes} onRun={runAlgorithm} onClose={closeModal}/>
      )}
      {modal === 'saveAs' && (
        <SaveAsModal currentName={modalData?.name || currentFile.name} onSave={saveFile} onClose={closeModal}/>
      )}
      {modal === 'newFile' && (
        <NewFileModal onConfirm={newFile} onClose={closeModal}/>
      )}
      {modal === 'analysis' && (
        <AnalysisModal analysis={modalData} nodes={nodes} edges={edges} onClose={closeModal}/>
      )}

      {/* ── Feature Panels ── */}
      {showFleet        && <FleetPanel        onClose={() => setShowFleet(false)}/>}
      {showParking      && <ParkingPanel      onClose={() => setShowParking(false)}/>}
      {showGamification && <GamificationPanel onClose={() => setShowGamification(false)}/>}
      {showVoice        && <VoiceAssistant    onClose={() => setShowVoice(false)}/>}
      {showDecision     && <DecisionEngine    onClose={() => setShowDecision(false)}/>}

      {/* Toast */}
      <Toast toast={toast}/>
    </div>
  );
}
