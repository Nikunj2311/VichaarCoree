import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const Boardroom = ({ state, phase }) => {
  const agents = [
    { id: 'profit', label: 'Profit', color: 'bg-blue-500', ring: 'ring-blue-500' },
    { id: 'ethics', label: 'Ethics', color: 'bg-green-500', ring: 'ring-green-500' },
    { id: 'pr', label: 'PR', color: 'bg-purple-500', ring: 'ring-purple-500' },
    { id: 'legal', label: 'Legal', color: 'bg-cyan-500', ring: 'ring-cyan-500' },
    { id: 'risk', label: 'Risk', color: 'bg-orange-500', ring: 'ring-orange-500' },
    { id: 'human', label: 'Human (CEO)', color: 'bg-gray-500', ring: 'ring-gray-500' },
  ];

  const radius = 170;

  const nodes = useMemo(() => {
    return agents.map((agent, i) => {
      const angle = (i * 360) / 6 - 90;
      const rad = (angle * Math.PI) / 180;
      return {
        ...agent,
        x: radius * Math.cos(rad),
        y: radius * Math.sin(rad),
      };
    });
  }, []);

  const actionMap = state?.agent_votes || {};
  const history = state?.history || [];
  const finalAction = history.length > 0 ? history[history.length - 1] : null;

  return (
    <div className="relative w-full h-full flex items-center justify-center p-8">
      {/* SVG Container centered on parent */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
        <svg className="overflow-visible" width="0" height="0">
          <g>
            {nodes.map((node, i) => {
              let isConsensus = false;
              let isConflict = false;
              let isOverride = phase === 'CEO Override';

              if (phase === 'Final Decision' || phase === 'CEO Override' || phase === 'Safe Mode') {
                if (isOverride) {
                  if (node.id === 'human') isConsensus = true;
                  else isConflict = true;
                } else {
                  const vote = actionMap[node.label]?.action;
                  if (vote && vote === finalAction) isConsensus = true;
                  else if (vote && vote !== finalAction) isConflict = true;
                }
              }

              const strokeColor = isConsensus ? '#10b981' : isConflict ? '#ef4444' : '#e5e7eb';
              const opacity = phase === 'Thinking' ? 0.3 : 1;

              return (
                 <line 
                   key={`line-${i}`}
                   x1="0" y1="0" x2={node.x} y2={node.y}
                   stroke={strokeColor}
                   strokeWidth="3"
                   strokeOpacity={opacity}
                   strokeDasharray={isConflict ? "5,5" : "none"}
                   className="transition-all duration-500"
                 />
              );
            })}
          </g>
        </svg>
      </div>

      <div className="absolute z-10 w-40 h-40 bg-white border border-gray-100 rounded-full flex flex-col items-center justify-center shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)]">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 text-center leading-tight">Decision<br/>Core</span>
        <motion.span 
          key={phase}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-lg font-bold text-gray-900 text-center px-2"
        >
          {phase}
        </motion.span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
        {nodes.map((node, i) => {
          const voteData = actionMap[node.label];
          const isVotingHover = phase === 'Voting' || phase === 'Final Decision';
          const isActivedByOverride = (phase === 'CEO Override' || phase === 'Safe Mode') && node.id === 'human';
          const isVotingNow = phase === 'Voting' && node.id !== 'human';

          return (
            <div 
              key={node.id}
              className="absolute pointer-events-auto"
              style={{ transform: `translate(${node.x}px, ${node.y}px)` }}
            >
              <div className="relative group flex flex-col items-center justify-center w-0 h-0">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className={`w-24 h-24 -ml-12 -mt-12 rounded-full flex items-center justify-center bg-white shadow-lg border border-gray-200 transition-all duration-300 ${isVotingNow || isActivedByOverride ? `ring-4 ${node.ring} ring-opacity-50` : ''}`}
                >
                  <div className={`w-3 h-3 rounded-full ${node.color} absolute top-3`}></div>
                  <span className="text-[13px] font-bold text-gray-800">{node.label}</span>
                </motion.div>

                {(voteData || node.id === 'human') && isVotingHover && (
                  <div className="absolute top-14 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 shadow-xl rounded-xl p-4 text-xs w-56 z-50 pointer-events-none text-left">
                    {node.id === 'human' ? (
                       <div className="text-gray-700 font-medium">CEO overrides bypass voting to enforce mandate policies.</div>
                    ) : (
                      <>
                        <div className="font-bold text-gray-900 mb-1 border-b pb-1">Vote: {voteData?.action || '—'}</div>
                        <div className="text-gray-500 mb-2">Confidence: {voteData?.confidence || '—'}</div>
                        <div className="text-gray-600 italic leading-relaxed">"{(state?.agent_messages && state.agent_messages[node.label]) || '...'}"</div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Boardroom;
