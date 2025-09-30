import React, { useRef } from 'react';

const UploadSection = ({ onUpload }) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/json') {
      onUpload(file);
    } else {
      alert('Please select a valid JSON file');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold text-gray-700 mb-3">Upload Scan Results</h3>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileSelect}
        className="hidden"
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        📤 Upload JSON
      </button>

      <div className="mt-3 text-xs text-gray-500">
        Upload scan results from your local scanner
      </div>
    </div>
  );
};

export default UploadSection;