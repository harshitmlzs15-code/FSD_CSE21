const http = require('node:http')

function handleRequest(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  if (req.url !== '/') {
    res.writeHead(404)
    return res.end('Page not found')
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { Allow: 'GET' })
    return res.end('Use GET')
  }
  res.writeHead(200)
  res.end('Hello World')
}

if (require.main === module) http.createServer(handleRequest).listen(3003, '127.0.0.1')
module.exports = handleRequest
