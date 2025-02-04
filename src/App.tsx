import React, { useState } from 'react';
import { Plus, X, Home, ChevronDown, Edit, Trash2 } from 'lucide-react';

const SURVEY_TYPES = [
  { id: 'SID', color: '#FF6B6B', label: 'SID' },
  { id: 'SED', color: '#FFA94D', label: 'SED' },
  { id: 'SM', color: '#FFD43B', label: 'SM' },
  { id: 'SF', color: '#A9E34B', label: 'SF' },
  { id: 'SIS', color: '#69DB7C', label: 'SIS' },
  { id: 'SES', color: '#38D9A9', label: 'SES' },
  { id: 'SGT', color: '#3BC9DB', label: 'SGT' },
  { id: 'SP', color: '#4DABF7', label: 'SP' },
];

const SurveyButton = ({ type, selected, onClick }) => (
  <button
    className={`w-16 h-8 rounded font-medium shadow-sm ${
      selected ? 'ring-2 ring-blue-500' : ''
    }`}
    style={{ backgroundColor: type.color }}
    onClick={() => onClick(type)}
  >
    {type.label}
  </button>
);

const SurveyPoint = ({ x, y, type, number, selected, onClick }) => (
  <div
    className="absolute cursor-pointer flex items-center justify-center text-xs font-bold text-white"
    style={{
      left: `${x}%`,
      top: `${y}%`,
      width: '24px',
      height: '24px',
      backgroundColor: type.color,
      border: selected ? '2px solid white' : 'none',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
      transform: 'translate(-50%, -50%)',
    }}
    onClick={onClick}
  >
    {number}
  </div>
);

const Demo = () => {
  const [selectedLevel, setSelectedLevel] = useState('RdC');
  const [selectedTool, setSelectedTool] = useState(null);
  const [surveys, setSurveys] = useState({});
  const [selectedPoint, setSelectedPoint] = useState(null);

  const levels = ['SS', 'RdC', 'R+1', 'R+2', 'R+3'];

  const handleMapClick = (e) => {
    if (!selectedTool) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newSurvey = {
      id: Date.now(),
      type: selectedTool.id,
      x,
      y,
      number: `${selectedLevel}.${(surveys[selectedLevel]?.length || 0) + 1}`,
    };

    setSurveys((prev) => ({
      ...prev,
      [selectedLevel]: [...(prev[selectedLevel] || []), newSurvey],
    }));
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white border-b">
        <div className="flex gap-2">
          <div className="bg-blue-600 text-white p-2 rounded">LT</div>
        </div>
        <div className="text-blue-600 font-medium">
          Implantation - {selectedLevel}
        </div>
        <div className="flex gap-2">
          <button className="bg-white px-4 py-2 rounded shadow hover:bg-gray-50">
            Apperçu
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Save
          </button>
          <button className="bg-white p-2 rounded shadow hover:bg-gray-50">
            <Home className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="w-64 bg-white border-r p-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-blue-600 font-medium">Niveaux</span>
            <button className="p-1 hover:bg-gray-100 rounded">
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-1">
            {levels.map((level) => (
              <div
                key={level}
                className={`p-2 rounded cursor-pointer ${
                  selectedLevel === level
                    ? 'bg-blue-50 text-blue-600'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedLevel(level)}
              >
                {level}
              </div>
            ))}
          </div>

          <div className="mt-8">
            <button
              className="w-full p-2 text-left flex items-center justify-between"
              onClick={() => setSelectedTool(null)}
            >
              <span className="text-blue-600 font-medium">Sondages</span>
            </button>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {SURVEY_TYPES.map((type) => (
                <SurveyButton
                  key={type.id}
                  type={type}
                  selected={selectedTool?.id === type.id}
                  onClick={setSelectedTool}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 p-4">
          <div
            className="w-full h-full bg-white rounded-lg shadow-lg relative"
            onClick={handleMapClick}
          >
            {/* Placeholder for PDF viewer */}
            <img
              src="/api/placeholder/800/600"
              alt="Floor plan"
              className="w-full h-full object-cover rounded-lg"
            />

            {/* Survey points */}
            {(surveys[selectedLevel] || []).map((survey) => (
              <SurveyPoint
                key={survey.id}
                x={survey.x}
                y={survey.y}
                type={SURVEY_TYPES.find((t) => t.id === survey.type)}
                number={survey.number}
                selected={selectedPoint === survey.id}
                onClick={() => setSelectedPoint(survey.id)}
              />
            ))}

            {/* Tools overlay */}
            <div className="absolute top-4 right-4 space-x-2">
              <button className="p-2 bg-white rounded shadow hover:bg-gray-50">
                <ChevronDown size={20} />
              </button>
              <button className="p-2 bg-white rounded shadow hover:bg-gray-50">
                <Home size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Demo;
