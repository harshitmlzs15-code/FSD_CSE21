const { makeClient } = require('../lib/database')
const studentApp = require('./app')

async function start() {
  const client = makeClient()
  try {
    await client.connect()
    const app = studentApp(client.db('studentDB').collection('students'))
    const server = app.listen(3009, '127.0.0.1', error => {
      if (error) {
        console.error(error.code)
        process.exitCode = 1
        client.close()
      } else console.log('http://127.0.0.1:3009/students')
    })
    function stop() { server.close(() => client.close()) }
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
  } catch (error) {
    await client.close()
    console.error('Cannot connect to studentDB', error.name)
    process.exitCode = 1
  }
}

if (require.main === module) start()
