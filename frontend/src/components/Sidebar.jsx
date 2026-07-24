import React from 'react';

const Sidebar = ({ metrics = {}, onStep, onReset, loading }) => {
  const metricItems = [
    { key: 'expected_profit', label: 'Profit Score', color: 'bg-blue-500' },
    { key: 'env_impact', label: 'Ethics Score', color: 'bg-green-500' },
    { key: 'public_sentiment', label: 'Customer Score', color: 'bg-purple-500' },
    { key: 'legal_risk', label: 'Legal Score', color: 'bg-cyan-500' },
    { key: 'cost', label: 'Risk Score', color: 'bg-orange-500' },
  ];

  return (
    <div className="w-72 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Vichaar-Core</h1>
        <p className="text-gray-500 font-medium">AI Boardroom</p>
      </div>

      <div className="mb-8">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Board Members</h2>
        <ul className="space-y-3">
          <AgentItem color="bg-blue-500" name="Profit" />
          <AgentItem color="bg-green-500" name="Ethics" />
          <AgentItem color="bg-purple-500" name="PR" />
          <AgentItem color="bg-cyan-500" name="Legal" />
          <AgentItem color="bg-orange-500" name="Risk" />
          <AgentItem color="bg-gray-400" name="Human (CEO)" />
        </ul>
      </div>

      <div className="flex-1">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Real-time Metrics</h2>
        <div className="space-y-4">
          {metricItems.map(item => {
            const val = metrics[item.key] !== undefined ? metrics[item.key] : 0;
            return (
              <div key={item.key}>
                <div className="flex justify-between text-sm mb-1 font-medium">
                  <span className="text-gray-700">{item.label}</span>
                  <span className="text-gray-900">{Math.round(val * 100)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full ${item.color} transition-all duration-500`}
                    style={{ width: `${val * 100}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-auto pt-6 space-y-3">
        <button 
          onClick={onStep} 
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50 shadow-sm"
        >
          {loading ? 'Processing...' : 'Run Decision Step'}
        </button>
        <button 
          onClick={onReset} 
          disabled={loading}
          className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
        >
          Reset Scenario
        </button>
      </div>
    </div>
  );
};

const AgentItem = ({ color, name }) => (
  <li className="flex items-center gap-3">
    <span className={`w-3 h-3 rounded-full ${color}`}></span>
    <span className="text-sm font-medium text-gray-700">{name}</span>
  </li>
);

export default Sidebar;
