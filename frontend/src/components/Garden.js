import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Garden.css';

function Garden({ courseCode }) {
  const { user } = useAuth();
  const [gardenData, setGardenData] = useState({
    currentWeekSeed: null,
    weeklyProgress: [],
    gardenPlants: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (courseCode && user?.student_number) {
      fetchGardenData();
    }
  }, [courseCode, user]);

  const fetchGardenData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(
        `http://localhost:5000/api/garden/${courseCode}/${user.student_number}`
      );
      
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

  const getCurrentWeekProgress = () => {
    if (!gardenData.currentWeekSeed) return 0;
    const { activitiesCompleted, activitiesNeeded } = gardenData.currentWeekSeed;
    return Math.min((activitiesCompleted / activitiesNeeded) * 100, 100);
  };

  const getSeedImage = (seedType) => {
    return `/images/seeds/${seedType}.png`;
  };

  const getPlantImage = (plantType) => {
    return `/images/plants/${plantType}.png`;
  };

  const renderCurrentWeekSeed = () => {
    if (!gardenData.currentWeekSeed) {
      return (
        <div style={{ 
          textAlign: 'center', 
          padding: '20px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '8px',
          margin: '20px 0'
        }}>
          <p>No active seed this week. Check back next week!</p>
        </div>
      );
    }

    const { seedType, activitiesCompleted, activitiesNeeded } = gardenData.currentWeekSeed;
    const progress = getCurrentWeekProgress();
    const isComplete = activitiesCompleted >= activitiesNeeded;

    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '20px', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        <h4>Your seed for the week:</h4>
        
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
          <div style={{
            backgroundColor: '#e9ecef',
            borderRadius: '20px',
            padding: '4px',
            marginBottom: '10px'
          }}>
            <div style={{
              backgroundColor: isComplete ? '#28a745' : '#007bff',
              height: '10px',
              borderRadius: '16px',
              width: `${progress}%`,
              transition: 'width 0.3s ease'
            }}></div>
          </div>
          
          <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
            Activities completed: <strong>{activitiesCompleted}/{activitiesNeeded}</strong>
          </p>
          
          {isComplete ? (
            <p style={{ color: '#28a745', fontWeight: 'bold' }}>
              🌱 Seed ready to grow! Check your garden next week.
            </p>
          ) : (
            <p style={{ color: '#666', fontSize: '14px' }}>
              Complete {activitiesNeeded - activitiesCompleted} more activities to grow your plant
            </p>
          )}
        </div>
      </div>
    );
  };

  const renderGarden = () => {
    return (
      <div style={{ 
        position: 'relative', 
        textAlign: 'center',
        margin: '30px 0'
      }}>
        <h4>Your Garden</h4>
        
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
          {gardenData.gardenPlants.map((plant) => (
            <img
              key={plant.id}
              src={getPlantImage(plant.plantType)}
              alt={plant.grown ? `${plant.plantType} plant` : 'DeadPlant1'}
              style={{
                position: 'absolute',
                left: `${plant.position.x}%`,
                top: `${plant.position.y}%`,
                width: '100px',
                height: '100px',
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
      
      {/* Weekly Progress History */}
      {gardenData.weeklyProgress.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h4>Previous Weeks</h4>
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