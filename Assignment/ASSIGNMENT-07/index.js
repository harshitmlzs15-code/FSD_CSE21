const { runLab } = require('../lib/database')

async function setup(db) {
  const exists = await db.listCollections({ name: 'students' }).hasNext()
  if (!exists) await db.createCollection('students')
  console.log('Ready:', db.databaseName, 'students')
}

if (require.main === module) runLab(setup)
module.exports = setup
