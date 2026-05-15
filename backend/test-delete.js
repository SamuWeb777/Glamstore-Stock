const http = require('http');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sIjoiYWRtaW4iLCJpYXQiOjE3Nzg4NjU3NDIsImV4cCI6MTc3OTQ3MDU0Mn0.0bEyk9gI5nuLf8l_8b0LjHQCSAOLoUxb9dMxtri794o';

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/productos/1',
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => { console.log('Status:', res.statusCode); console.log('Response:', body); });
});

req.on('error', (e) => { console.error('Error:', e.message); });
req.end();