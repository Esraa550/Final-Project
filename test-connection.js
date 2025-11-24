const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/auth/health',
  method: 'GET',
  timeout: 5000, // 5 second timeout
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  res.on('data', (d) => {
    console.log('Response:', d.toString());
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.on('timeout', () => {
  console.error('Request timed out');
  req.destroy();
});

req.end();
