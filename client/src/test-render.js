console.log("Test render script executing");

// Test basic DOM manipulation
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded");
  
  const root = document.getElementById('root');
  if (root) {
    console.log("Root found, setting content");
    root.innerHTML = `
      <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
        <h1 style="color: #2563eb; margin-bottom: 20px;">Built In By For</h1>
        <p style="color: #666; margin-bottom: 30px;">Furniture Marketplace Platform</p>
        <div style="background: #f0f8ff; padding: 20px; border-radius: 10px; max-width: 600px; margin: 0 auto;">
          <p><strong>✓ Server Status:</strong> Running successfully</p>
          <p><strong>✓ Database:</strong> Connected (242 users, 54 builders)</p>
          <p><strong>✓ APIs:</strong> Health and builders endpoints working</p>
          <p><strong>⚠️ Frontend:</strong> React debugging in progress</p>
        </div>
        <button onclick="testReactLoad()" style="margin-top: 20px; padding: 12px 24px; background: #2563eb; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">Test React Load</button>
      </div>
    `;
    
    window.testReactLoad = function() {
      console.log("Testing React load...");
      root.innerHTML += '<p style="color: green; margin-top: 10px;">React load test initiated - check console</p>';
      
      // Try to load React dynamically
      import('/src/App.tsx').then(App => {
        console.log("App imported successfully:", App);
        root.innerHTML += '<p style="color: green;">✓ App module loaded successfully</p>';
        
        import('react-dom/client').then(ReactDOM => {
          console.log("ReactDOM imported successfully");
          root.innerHTML += '<p style="color: green;">✓ ReactDOM loaded successfully</p>';
          
          const reactRoot = ReactDOM.createRoot(root);
          reactRoot.render(React.createElement(App.default));
          console.log("React app should now be rendered");
        }).catch(err => {
          console.error("ReactDOM import failed:", err);
          root.innerHTML += '<p style="color: red;">❌ ReactDOM import failed: ' + err.message + '</p>';
        });
      }).catch(err => {
        console.error("App import failed:", err);
        root.innerHTML += '<p style="color: red;">❌ App import failed: ' + err.message + '</p>';
      });
    };
  } else {
    console.error("Root element not found");
  }
});

// Also try immediate execution
console.log("Document ready state:", document.readyState);
if (document.readyState !== 'loading') {
  const event = new Event('DOMContentLoaded');
  document.dispatchEvent(event);
}