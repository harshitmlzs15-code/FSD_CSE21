const { MongoClient } = require('mongodb')

function makeClient() {
  const uri = process.env.FSD_MONGODB_URI || 'mongodb://127.0.0.1:27017'
  return new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
}

async function runLab(task) {
  const client = makeClient()
  try {
    await client.connect()
    await task(client.db('studentDB'))
  } catch (error) {
    console.error('Check MongoDB and access to studentDB.', error.name, error.code)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}
module.exports = { makeClient, runLab }
