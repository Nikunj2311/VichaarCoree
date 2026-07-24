import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Boardroom from '../components/Boardroom';
import RightPanel from '../components/RightPanel';
import { getState, runStep, resetScenario } from '../services/api';

const Dashboard = () => {
  const [gameState, setGameState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('Thinking');

  const initScenario = async () => {
    try {
      const data = await resetScenario({ task_id: 'supply_chain_collapse' });
      setGameState(data.observation || data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    initScenario();
  }, []);

  const handleStep = async () => {
    setLoading(true);
    setPhase('Voting');
    try {
      const res = await runStep();
      
      let newPhase = 'Final Decision';
      // Read decision source from info or assume from state if present
      const decisionSource = res.info?.decision_source || res.observation?.info?.decision_source || 'agents';
      
      if (decisionSource === 'ceo') newPhase = 'CEO Override';
      else if (decisionSource === 'safe_mode') newPhase = 'Safe Mode';
      
      setPhase(newPhase);
      setGameState(res.observation || res);
      
      setTimeout(() => setPhase('Thinking'), 3000);
      
    } catch (e) {
      console.error(e);
      setPhase('Thinking');
    }
    setLoading(false);
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      const res = await resetScenario({ task_id: 'easy' });
      setGameState(res.observation || res);
      setPhase('Thinking');
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  if (!gameState) return <div className="flex items-center justify-center h-screen bg-[#f5f1ea] font-sans">Loading backend state...</div>;

  return (
    <div className="flex h-screen w-full max-w-[1600px] mx-auto p-6 gap-6">
      <Sidebar 
        metrics={gameState.metrics} 
        onStep={handleStep} 
        onReset={handleReset} 
        loading={loading} 
      />
      <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
        <Boardroom state={gameState} phase={phase} />
      </div>
      <RightPanel state={gameState} />
    </div>
  );
};

export default Dashboard;
