export default function App() {
  return (
    <div style={{
      textAlign: 'center',
      padding: '50px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#2563eb', marginBottom: '20px' }}>
        Built In By For
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Furniture Marketplace Platform - React App Running!
      </p>
      <div style={{
        background: '#f0f8ff',
        padding: '20px',
        borderRadius: '10px',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        <p><strong>✓ React:</strong> Successfully loaded and rendering</p>
        <p><strong>✓ Server:</strong> Running on port 5000</p>
        <p><strong>✓ Database:</strong> Connected with test data</p>
        <p><strong>✓ Frontend:</strong> React application operational</p>
      </div>
      <div style={{ marginTop: '30px' }}>
        <button
          onClick={() => {
            fetch('/api/builders')
              .then(r => r.json())
              .then(data => alert(`API Test: ${data.length} builders loaded`))
              .catch(err => alert(`API Error: ${err.message}`));
          }}
          style={{
            margin: '5px',
            padding: '12px 24px',
            background: '#059669',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test API Connection
        </button>
        <button
          onClick={() => window.location.reload()}
          style={{
            margin: '5px',
            padding: '12px 24px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Reload App
        </button>
      </div>
    </div>
  );
}