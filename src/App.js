import React, { useState, useEffect } from 'react';

const CityDistanceCalculator = () => {
  const [cities, setCities] = useState([
    { id: 'Mumbai', x: 100, y: 280 },
    { id: 'Delhi', x: 120, y: 80 },
    { id: 'Bangalore', x: 150, y: 420 },
    { id: 'Hyderabad', x: 250, y: 350 },
    { id: 'Chennai', x: 300, y: 480 },
    { id: 'Kolkata', x: 400, y: 150 },
    { id: 'Pune', x: 180, y: 320 },
    { id: 'Ahmedabad', x: 50, y: 200 },
    { id: 'Jaipur', x: 80, y: 120 },
    { id: 'Lucknow', x: 280, y: 100 },
    { id: 'Nagpur', x: 300, y: 280 },
    { id: 'Indore', x: 180, y: 220 },
    { id: 'Bhopal', x: 220, y: 200 },
    { id: 'Visakhapatnam', x: 380, y: 320 },
    { id: 'Surat', x: 90, y: 240 }
  ]);
  
  const [routes, setRoutes] = useState([
    { from: 'Mumbai', to: 'Pune', distance: 150 },
    { from: 'Mumbai', to: 'Surat', distance: 280 },
    { from: 'Mumbai', to: 'Ahmedabad', distance: 530 },
    { from: 'Delhi', to: 'Jaipur', distance: 280 },
    { from: 'Delhi', to: 'Lucknow', distance: 550 },
    { from: 'Delhi', to: 'Bhopal', distance: 780 },
    { from: 'Bangalore', to: 'Chennai', distance: 350 },
    { from: 'Bangalore', to: 'Hyderabad', distance: 570 },
    { from: 'Bangalore', to: 'Pune', distance: 840 },
    { from: 'Hyderabad', to: 'Chennai', distance: 630 },
    { from: 'Hyderabad', to: 'Nagpur', distance: 500 },
    { from: 'Hyderabad', to: 'Visakhapatnam', distance: 620 },
    { from: 'Kolkata', to: 'Lucknow', distance: 990 },
    { from: 'Kolkata', to: 'Visakhapatnam', distance: 680 },
    { from: 'Pune', to: 'Hyderabad', distance: 560 },
    { from: 'Pune', to: 'Indore', distance: 580 },
    { from: 'Pune', to: 'Nagpur', distance: 680 },
    { from: 'Ahmedabad', to: 'Surat', distance: 260 },
    { from: 'Ahmedabad', to: 'Indore', distance: 420 },
    { from: 'Ahmedabad', to: 'Jaipur', distance: 660 },
    { from: 'Jaipur', to: 'Delhi', distance: 280 },
    { from: 'Jaipur', to: 'Indore', distance: 590 },
    { from: 'Lucknow', to: 'Bhopal', distance: 680 },
    { from: 'Lucknow', to: 'Nagpur', distance: 880 },
    { from: 'Nagpur', to: 'Bhopal', distance: 350 },
    { from: 'Nagpur', to: 'Indore', distance: 440 },
    { from: 'Nagpur', to: 'Visakhapatnam', distance: 720 },
    { from: 'Indore', to: 'Bhopal', distance: 190 },
    { from: 'Indore', to: 'Surat', distance: 410 },
    { from: 'Bhopal', to: 'Delhi', distance: 780 },
    { from: 'Visakhapatnam', to: 'Chennai', distance: 780 },
    { from: 'Surat', to: 'Mumbai', distance: 280 },
    { from: 'Chennai', to: 'Bangalore', distance: 350 }
  ]);
  
  const [source, setSource] = useState('Mumbai');
  const [destination, setDestination] = useState('Kolkata');
  const [shortestPath, setShortestPath] = useState([]);
  const [distances, setDistances] = useState({});
  const [visited, setVisited] = useState(new Set());
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentExploring, setCurrentExploring] = useState(null);

  const dijkstra = (start, end) => {
    const dist = {};
    const prev = {};
    const unvisited = new Set();
    const visitedNodes = [];

    cities.forEach(city => {
      dist[city.id] = Infinity;
      prev[city.id] = null;
      unvisited.add(city.id);
    });
    
    dist[start] = 0;

    while (unvisited.size > 0) {
      let minNode = null;
      let minDist = Infinity;
      
      unvisited.forEach(cityId => {
        if (dist[cityId] < minDist) {
          minDist = dist[cityId];
          minNode = cityId;
        }
      });

      if (minNode === null || dist[minNode] === Infinity) break;
      
      unvisited.delete(minNode);
      visitedNodes.push(minNode);

      routes.forEach(route => {
        if (route.from === minNode && unvisited.has(route.to)) {
          const alt = dist[minNode] + route.distance;
          if (alt < dist[route.to]) {
            dist[route.to] = alt;
            prev[route.to] = minNode;
          }
        }
        if (route.to === minNode && unvisited.has(route.from)) {
          const alt = dist[minNode] + route.distance;
          if (alt < dist[route.from]) {
            dist[route.from] = alt;
            prev[route.from] = minNode;
          }
        }
      });
    }

    const path = [];
    let current = end;
    
    if (prev[current] !== null || current === start) {
      while (current !== null) {
        path.unshift(current);
        current = prev[current];
      }
    }

    return { distances: dist, path, visitedOrder: visitedNodes };
  };

  const animatePath = async () => {
    setIsAnimating(true);
    setVisited(new Set());
    setShortestPath([]);
    setCurrentExploring(null);
    
    const result = dijkstra(source, destination);
    
    for (let i = 0; i < result.visitedOrder.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      setCurrentExploring(result.visitedOrder[i]);
      setVisited(prev => new Set([...prev, result.visitedOrder[i]]));
      setDistances({ ...result.distances });
    }
    
    setCurrentExploring(null);
    await new Promise(resolve => setTimeout(resolve, 600));
    setShortestPath(result.path);
    setDistances(result.distances);
    setIsAnimating(false);
  };

  const reset = () => {
    setShortestPath([]);
    setDistances({});
    setVisited(new Set());
    setCurrentExploring(null);
    setIsAnimating(false);
  };

  const isRouteInPath = (city1, city2) => {
    for (let i = 0; i < shortestPath.length - 1; i++) {
      if ((shortestPath[i] === city1 && shortestPath[i + 1] === city2) ||
          (shortestPath[i] === city2 && shortestPath[i + 1] === city1)) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <svg className="text-indigo-600" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
            </svg>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Indian Cities Distance Calculator
            </h1>
          </div>
          <p className="text-gray-600 mb-8 text-lg">
            Calculate the shortest route between major Indian cities using Dijkstra's Algorithm
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-600">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                Source City
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                disabled={isAnimating}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-medium"
              >
                {cities.map(city => (
                  <option key={city.id} value={city.id}>{city.id}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-600">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                Destination City
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                disabled={isAnimating}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-medium"
              >
                {cities.map(city => (
                  <option key={city.id} value={city.id}>{city.id}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={animatePath}
                disabled={isAnimating}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                Calculate Route
              </button>
            </div>

            <div className="flex items-end">
              <button
                onClick={reset}
                disabled={isAnimating}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"></polyline>
                  <polyline points="23 20 23 14 17 14"></polyline>
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path>
                </svg>
                Reset
              </button>
            </div>
          </div>

          {shortestPath.length > 0 && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6 mb-8 shadow-md">
              <h3 className="font-bold text-green-900 mb-3 text-xl flex items-center gap-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-green-600">
                  <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                </svg>
                Optimal Route Found!
              </h3>
              <div className="space-y-2">
                <p className="text-green-800 text-lg">
                  <span className="font-semibold">Route:</span> {shortestPath.join(' → ')}
                </p>
                <p className="text-green-800 text-lg">
                  <span className="font-semibold">Total Distance:</span> {distances[destination]} km
                </p>
                <p className="text-green-700 text-sm mt-2">
                  <span className="font-semibold">Cities in route:</span> {shortestPath.length} | 
                  <span className="font-semibold ml-2">Segments:</span> {shortestPath.length - 1}
                </p>
              </div>
            </div>
          )}

          {currentExploring && (
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4 mb-8">
              <p className="text-yellow-800 font-semibold">
                🔍 Currently exploring: <span className="text-yellow-900">{currentExploring}</span>
              </p>
            </div>
          )}

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 border-2 border-gray-200 shadow-inner">
            <svg width="100%" height="600" viewBox="0 0 450 550" className="mx-auto">
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <polygon points="0 0, 10 3, 0 6" fill="#9ca3af" />
                </marker>
                <marker id="arrowhead-path" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <polygon points="0 0, 10 3, 0 6" fill="#10b981" />
                </marker>
              </defs>

              {routes.map((route, idx) => {
                const fromCity = cities.find(c => c.id === route.from);
                const toCity = cities.find(c => c.id === route.to);
                if (!fromCity || !toCity) return null;

                const isInPath = isRouteInPath(route.from, route.to);
                const midX = (fromCity.x + toCity.x) / 2;
                const midY = (fromCity.y + toCity.y) / 2;

                const angle = Math.atan2(toCity.y - fromCity.y, toCity.x - fromCity.x);
                const offsetX = Math.sin(angle) * 15;
                const offsetY = -Math.cos(angle) * 15;

                return (
                  <g key={idx}>
                    <line
                      x1={fromCity.x}
                      y1={fromCity.y}
                      x2={toCity.x}
                      y2={toCity.y}
                      stroke={isInPath ? '#10b981' : '#d1d5db'}
                      strokeWidth={isInPath ? 5 : 2}
                      className="transition-all duration-300"
                      opacity={isInPath ? 1 : 0.6}
                    />
                    <rect
                      x={midX + offsetX - 22}
                      y={midY + offsetY - 12}
                      width="44"
                      height="24"
                      rx="12"
                      fill={isInPath ? '#10b981' : 'white'}
                      stroke={isInPath ? '#059669' : '#9ca3af'}
                      strokeWidth="2"
                    />
                    <text
                      x={midX + offsetX}
                      y={midY + offsetY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-bold"
                      fill={isInPath ? 'white' : '#374151'}
                    >
                      {route.distance}
                    </text>
                  </g>
                );
              })}

              {cities.map(city => {
                const isInShortestPath = shortestPath.includes(city.id);
                const isVisitedCity = visited.has(city.id);
                const isSourceCity = city.id === source;
                const isDestCity = city.id === destination;
                const isExploring = currentExploring === city.id;

                let fillColor = '#e5e7eb';
                let strokeColor = '#6b7280';
                let textColor = '#1f2937';
                
                if (isSourceCity) {
                  fillColor = '#10b981';
                  strokeColor = '#059669';
                  textColor = 'white';
                } else if (isDestCity) {
                  fillColor = '#ef4444';
                  strokeColor = '#dc2626';
                  textColor = 'white';
                } else if (isInShortestPath) {
                  fillColor = '#3b82f6';
                  strokeColor = '#2563eb';
                  textColor = 'white';
                } else if (isExploring) {
                  fillColor = '#fbbf24';
                  strokeColor = '#f59e0b';
                } 
                return (
                  <g key={city.id}>
                    {isExploring && (
                      <circle
                        cx={city.x}
                        cy={city.y}
                        r="40"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="3"
                        opacity="0.5"
                      >
                        <animate
                          attributeName="r"
                          from="30"
                          to="45"
                          dur="1s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          from="0.7"
                          to="0"
                          dur="1s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r="28"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="3"
                      className="transition-all duration-300"
                      filter="drop-shadow(0 4px 6px rgba(0,0,0,0.1))"
                    />
                    <text
                      x={city.x}
                      y={city.y - 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-bold"
                      fill={textColor}
                    >
                      {city.id}
                    </text>
                    {distances[city.id] !== undefined && distances[city.id] !== Infinity && (
                      <g>
                        <rect
                          x={city.x - 28}
                          y={city.y + 35}
                          width="56"
                          height="22"
                          rx="11"
                          fill="#1f2937"
                          opacity="0.9"
                        />
                        <text
                          x={city.x}
                          y={city.y + 46}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="text-xs font-bold"
                          fill="white"
                        >
                          {distances[city.id]} km
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="flex items-center gap-3 bg-green-50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-green-500 border-3 border-green-700 flex-shrink-0"></div>
              <span className="text-sm font-semibold text-green-900">Source</span>
            </div>
            <div className="flex items-center gap-3 bg-red-50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-red-500 border-3 border-red-700 flex-shrink-0"></div>
              <span className="text-sm font-semibold text-red-900">Destination</span>
            </div>
            <div className="flex items-center gap-3 bg-yellow-50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-yellow-400 border-3 border-yellow-600 flex-shrink-0"></div>
              <span className="text-sm font-semibold text-yellow-900">Exploring</span>
            </div>
           
            <div className="flex items-center gap-3 bg-blue-50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-blue-500 border-3 border-blue-700 flex-shrink-0"></div>
              <span className="text-sm font-semibold text-blue-900">In Path</span>
            </div>
            <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-gray-300 border-3 border-gray-500 flex-shrink-0"></div>
              <span className="text-sm font-semibold text-gray-700">Unvisited</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityDistanceCalculator;