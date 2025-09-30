import React from 'react';
import { format } from 'date-fns';

const ScanList = ({ scans, selectedScan, onSelectScan, onDeleteScan }) => {
  return (
    <div className="bg-white rounded-lg shadow mt-4">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-gray-700">Available Scans</h3>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {scans.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No scans available
          </div>
        ) : (
          <div className="divide-y">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className={`p-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedScan === scan.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
                onClick={() => onSelectScan(scan.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {format(new Date(scan.timestamp), 'MMM dd, HH:mm')}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {scan.totalScanned} stocks scanned
                    </div>
                    {scan.summary && (
                      <div className="text-xs text-gray-400 mt-1">
                        {Object.entries(scan.summary)
                          .filter(([key, val]) => val > 0)
                          .map(([key, val]) => `${val} ${key.replace('_', ' ')}`)
                          .join(', ')}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteScan(scan.id);
                    }}
                    className="ml-2 text-red-500 hover:text-red-700"
                    title="Delete scan"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanList;