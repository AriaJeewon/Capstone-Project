// Garden: Visualizes weekly progress as plants growing on a garden background
// and shows the current week's seed/progress. Accepts optional start/end
// dates to align with the course's reporting window.
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Garden.css';

function Garden({ courseCode, courseStartDate, courseEndDate }) {
  const { user } = useAuth();
  // gardenData shape from API:
  // - currentWeekSeed: { seedType, activitiesCompleted, activitiesNeeded, weekStart, weekEnd }
  // - weeklyProgress: [ { week: ISODate, plantType, grown } ]
  // - gardenPlants: [ { id, plantType, position: { x, y }, grown } ]
  const [gardenData, setGardenData] = useState({
    currentWeekSeed: null,
    weeklyProgress: [],
    gardenPlants: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Re-fetch whenever course or student changes, or when date bounds change.
    // This keeps the visualization aligned with the selected course window.
    if (courseCode && user?.student_number) {
      fetchGardenData();
    }
  }, [courseCode, user, courseStartDate, courseEndDate]);

  // Load garden data for the student in the given course (optionally bounded
  // by a start/end date to focus the timeline).
  const fetchGardenData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (courseStartDate && courseEndDate) {
        params.append('start_date', courseStartDate);
        params.append('end_date', courseEndDate);
      }
      const url = `http://localhost:5000/api/garden/${courseCode}/${user.student_number}` + (params.toString() ? `?${params.toString()}` : '');
      const response = await axios.get(url);
      
      setGardenData(response.data);
    } catch (err) {
      console.error('Error fetching garden data:', err);
      setError('Failed to load garden data');
      
      // Fallback data for development
      setGardenData({
        currentWeekSeed: {
          seedType: 'Seed1',
          activitiesCompleted: 2,
          activitiesNeeded: 5,
          weekStart: '2024-01-15',
          weekEnd: '2024-01-21'
        },
        weeklyProgress: [
          { week: '2024-01-08', plantType: 'Bonsai', grown: true },
          { week: '2024-01-01', plantType: 'Cactus', grown: false }
        ],
        gardenPlants: [
          { id: 1, plantType: 'Bonsai', position: { x: 20, y: 30 }, grown: true },
          { id: 2, plantType: 'DeadPlant2', position: { x: 50, y: 40 }, grown: false }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // Utility: percentage progress for this week
  const getCurrentWeekProgress = () => {
    if (!gardenData.currentWeekSeed) return 0;
    const { activitiesCompleted, activitiesNeeded } = gardenData.currentWeekSeed;
    return Math.min((activitiesCompleted / activitiesNeeded) * 100, 100);
  };

  // Resolve seed/plant images (served from public/images)
  const getSeedImage = (seedType) => {
    return `/images/seeds/${seedType}.png`;
  };

  const getPlantImage = (plantType) => {
    return `/images/plants/${plantType}.png`;
  };

  const renderCurrentWeekSeed = () => {
  if (!gardenData.currentWeekSeed) {
    // No seed available for the current week (e.g. before semester start)
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          margin: '20px 0',
        }}
      >
        <p>No active seed this week. Check back next week!</p>
      </div>
    );
  }

  const { seedType, activitiesCompleted, activitiesNeeded } =
    gardenData.currentWeekSeed;
  const progress = getCurrentWeekProgress();
  const isComplete = activitiesCompleted >= activitiesNeeded;

  return (
  <>
    {/* Tracker Garden Header - Separate green section */}
    <div
      style={{
        background: 'linear-gradient(135deg, #74cc00, #5ba300)',
        color: 'white',
        padding: '25px',
        borderRadius: '10px',
        marginBottom: '20px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h2
        style={{
          margin: '0',
          fontSize: '28px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          justifyContent: 'center'
        }}
      >
        🌷 Tracker Garden
      </h2>
    </div>

    {/* Seed Section - Separate white section */}
    <div
      style={{
        textAlign: 'center',
        padding: '20px',
        background: '#f8f9fa',
        color: '#495057',
        borderRadius: '8px',
        marginBottom: '25px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h3>Your seed for the week:</h3>

      <div style={{ margin: '20px 0' }}>
        <img
          src={getSeedImage(seedType)}
          alt={`${seedType} seed`}
          style={{ width: '180px', height: '180px', objectFit: 'contain' }}
          onError={(e) => {
            // Fallback if image doesn't exist
            e.target.style.display = 'none';
          }}
        />
      </div>

      <div style={{ margin: '20px 0' }}>
        <div
          style={{
            backgroundColor: '#e9ecef',
            borderRadius: '20px',
            padding: '4px',
            marginBottom: '10px',
          }}
        >
          <div
            style={{
              backgroundColor: isComplete ? '#28a745' : '#007bff',
              height: '10px',
              borderRadius: '16px',
              width: `${progress}%`,
              transition: 'width 0.3s ease',
            }}
          ></div>
        </div>

        <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
          Activities completed:{' '}
          <strong>
            {activitiesCompleted}/{activitiesNeeded}
          </strong>
        </p>

        {isComplete ? (
          <p style={{ color: '#28a745', fontWeight: 'bold' }}>
            🌱 Seed ready to grow! Check your garden next week.
          </p>
        ) : (
          <p style={{ color: '#666', fontSize: '14px' }}>
            Complete {activitiesNeeded - activitiesCompleted} more activities
            to grow your plant
          </p>
        )}
      </div>
    </div>
  </>
);
};


  const renderGarden = () => {
    return (
      <div style={{ 
        position: 'relative', 
        textAlign: 'center',
        margin: '30px 0',
        color: '#495057'
      }}>
        <h3>Your Garden</h3>
        
        <div style={{ 
          position: 'relative', 
          display: 'inline-block',
          maxWidth: '100%'
        }}>
          {/* Garden background */}
          <img 
            src="/images/Garden.png" 
            alt="Garden background"
            style={{ 
              width: '100%', 
              maxWidth: '600px', 
              height: 'auto',
              borderRadius: '8px'
            }}
            onError={(e) => {
              // Fallback styling if garden background image doesn't exist
              e.target.style.display = 'none';
              e.target.nextElementSibling.style.backgroundColor = '#90EE90';
              e.target.nextElementSibling.style.minHeight = '300px';
              e.target.nextElementSibling.style.borderRadius = '8px';
              e.target.nextElementSibling.style.border = '2px solid #228B22';
            }}
          />
          
          {/* Fallback garden area */}
          <div style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'none'
          }}></div>

          {/* Plants positioned on the garden */}
          {/* Each plant is absolutely positioned relative to the background image.
              The backend supplies percentage coords so the layout scales
              responsively with the image width. */}
          {gardenData.gardenPlants.map((plant) => (
            <img
              key={plant.id}
              src={getPlantImage(plant.plantType)}
              className="garden-plant"
              style={{
                position: 'absolute',
                left: `${plant.position.x}%`,
                top: `${plant.position.y}%`,
                objectFit: 'contain',
                transform: 'translate(-50%, -50%)',
                zIndex: 2
              }}
              onError={(e) => {
                // Fallback emoji if plant image doesn't exist
                const emoji = plant.grown ? '🌸' : '🥀';
                e.target.style.display = 'none';
                const span = document.createElement('span');
                span.innerHTML = emoji;
                span.style.position = 'absolute';
                span.style.left = `${plant.position.x}%`;
                span.style.top = `${plant.position.y}%`;
                span.style.fontSize = '40px';
                span.style.transform = 'translate(-50%, -50%)';
                span.style.zIndex = '2';
                e.target.parentNode.appendChild(span);
              }}
            />
          ))}
        </div>

        {/* Summary counters for quick feedback */}
        <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
          <p>Plants grown: {gardenData.gardenPlants.filter(p => p.grown).length}</p>
          <p>Total weeks tracked: {gardenData.gardenPlants.length}</p>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Loading your garden...</h3>
        <div style={{ 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #28a745',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite',
          margin: '20px auto'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        backgroundColor: '#f8d7da',
        color: '#721c24',
        padding: '20px',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h4>Unable to load garden</h4>
        <p>{error}</p>
        {/* Retry fetch in case of transient network/server errors */}
        <button 
          onClick={fetchGardenData}
          style={{
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      
      {renderCurrentWeekSeed()}
      {renderGarden()}
      
      {/* Weekly Progress History: compact view of prior weeks with simple status */}
      {gardenData.weeklyProgress.length > 0 && (
        <div style={{ marginTop: '30px', color: '#495057' }}>
          <h3>Previous Weeks</h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', 
            gap: '15px',
            marginTop: '15px'
          }}>
            {gardenData.weeklyProgress.map((week, index) => (
              <div key={index} style={{
                padding: '15px',
                backgroundColor: week.grown ? '#d4edda' : '#f8d7da',
                borderRadius: '8px',
                textAlign: 'center',
                border: `1px solid ${week.grown ? '#c3e6cb' : '#f5c6cb'}`
              }}>
                <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>
                  Week of {new Date(week.week).toLocaleDateString()}
                </p>
                <p style={{ margin: '0', fontSize: '24px' }}>
                  {week.grown ? '🌱' : '🥀'}
                </p>
                <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
                  {week.grown ? 'Plant grown!' : 'Needs more care'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Garden;