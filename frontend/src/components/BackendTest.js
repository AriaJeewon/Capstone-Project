import { useState, useEffect } from 'react';
import axios from 'axios';

function BackendTest() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Function to fetch data from your backend
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/test');
        setData(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to connect to backend');
        setLoading(false);
        console.error('Backend connection error:', err);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{color: 'red'}}>Error: {error}</p>;

  return (
    <div>
      <h3>Backend Connection Test</h3>
      <p>✅ Successfully connected to backend!</p>
      <p>Data received: {JSON.stringify(data)}</p>
    </div>
  );
}

export default BackendTest;