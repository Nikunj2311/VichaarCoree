import React from 'react';

const RightPanel = ({ state }) => {
  const info = state?.info || {};
  // If decision_source is available in info or state.info, otherwise 'agents'
  const decisionSource = info.decision_source || state?.observation?.info?.decision_source || '—';
  
  const history = state?.history || [];
  const action = history.length > 0 ? history[history.length - 1] : '—';
  const scenario = state?.scenario || '—';
  
  const actionMap = state?.agent_votes || {};
  let consensusStr = '—';
  if (actionMap && Object.keys(actionMap).length > 0) {
    const votes = Object.values(actionMap).map(v => v.action);
    if (votes.length > 0 && action !== '—') {
      const matchCount = votes.filter(v => v === action).length;
      consensusStr = `${matchCount}/${votes.length} Agents`;
    }
  }

  return (
    <div className="w-80 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col">
      <h2 className="text-sm font-bold text-gray-900 tracking-tight mb-6 mt-1">Decision Breakdown</h2>
      
      <div className="space-y-6 flex-1">
        <BreakdownItem label="Current Scenario" value={scenario.replace(/_/g, ' ').toUpperCase()} />
        <BreakdownItem 
          label="Decision Source" 
          value={decisionSource.replace(/_/g, ' ').toUpperCase()} 
          highlight={decisionSource === 'ceo' || decisionSource === 'safe_mode'}
        />
        <BreakdownItem label="Consensus Count" value={consensusStr} />
        <BreakdownItem 
          label="Final Decision" 
          value={action.replace(/_/g, ' ').toUpperCase()} 
          isBadge={true}
        />

        <div className="pt-4 border-t border-gray-100 mt-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Event Info</h3>
          {info.events && info.events.length > 0 ? (
             <ul className="list-disc pl-4 text-sm text-gray-600 mb-4 space-y-1">
                {info.events.map((e, idx) => <li key={idx}>{e.replace(/_/g, ' ')}</li>)}
             </ul>
          ) : <div className="text-sm text-gray-500 italic mb-4">No events triggered.</div>}

          {info.active_penalties && info.active_penalties.length > 0 ? (
            <div className="text-sm text-red-600 font-medium">
              Penalties triggered: {info.active_penalties.join(', ')}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const BreakdownItem = ({ label, value, highlight, isBadge }) => (
  <div>
    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</div>
    {isBadge ? (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
        {value}
      </span>
    ) : (
      <div className={`text-sm font-medium ${highlight ? 'text-orange-600 font-bold' : 'text-gray-900'}`}>
        {value}
      </div>
    )}
  </div>
);

export default RightPanel;
