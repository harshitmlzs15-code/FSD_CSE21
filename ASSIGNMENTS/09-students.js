const express = require('express')
const { ObjectId } = require('mongodb')
const { makeClient } = require('./database')

function checkStudent(req, res, next) {
  const { name, age } = req.body || {}
  if (typeof name !== 'string' || !name.trim() || name.length > 100 ||
      !Number.isInteger(age) || age < 1 || age > 120) {
    return res.status(400).json({ error: 'Enter a name and a whole age from 1 to 120' })
  }
  res.locals.student = { name: name.trim(), age }
  next()
}

function studentApp(students) {
  const app = express()
  app.use(express.json({ limit: '16kb' }))
  app.param('id', (req, res, next, id) => {
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid ID' })
    res.locals.filter = { _id: new ObjectId(id) }
    next()
  })

  app.get('/students', async (req, res) => {
    res.json(await students.find({}).toArray())
  })
  app.get('/students/:id', async (req, res) => {
    const student = await students.findOne(res.locals.filter)
    if (!student) return res.sendStatus(404)
    res.json(student)
  })
  app.post('/students', checkStudent, async (req, res) => {
    const student = res.locals.student
    const result = await students.insertOne(student)
    res.status(201).json({ _id: result.insertedId, ...student })
  })
  app.put('/students/:id', checkStudent, async (req, res) => {
    const updated = await students.findOneAndUpdate(
      res.locals.filter, { $set: res.locals.student }, { returnDocument: 'after' }
    )
    if (!updated) return res.sendStatus(404)
    res.json(updated)
  })
  app.delete('/students/:id', async (req, res) => {
    const result = await students.deleteOne(res.locals.filter)
    res.sendStatus(result.deletedCount ? 204 : 404)
  })
  app.use((error, req, res, next) => {
    if (error.status === 400 || error.status === 413) return res.sendStatus(error.status)
    res.status(500).json({ error: 'Student database unavailable' })
  })
  return app
}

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
module.exports = studentApp
