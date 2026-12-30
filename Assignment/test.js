const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const { once } = require('node:events')
const { execFileSync } = require('node:child_process')
const { MongoClient, ObjectId } = require('mongodb')

async function serve(t, app) {
  const server = http.createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  return 'http://127.0.0.1:' + server.address().port
}

function json(method, data) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
}

test('01 click fires before next tick', () => {
  const log = execFileSync(process.execPath, ['ASSIGNMENT-01']).toString()
  assert.match(log, /Timer/)
  assert.match(log, /Immediate/)
  assert.match(log, /Start\nWelcome, Harshit\nGoodbye, Harshit\nEnd\nNext tick/)
})

test('02 notes are updated and removed', () => {
  const log = execFileSync(process.execPath, ['ASSIGNMENT-02']).toString()
  assert.match(log, /Topic: File CRUD/)
  assert.match(log, /Remaining files: \[\]/)
})

test('03 HTTP body, header and errors', async t => {
  const url = await serve(t, require('./ASSIGNMENT-03'))
  const response = await fetch(url)
  assert.match(response.headers.get('content-type'), /text\/plain/)
  assert.equal(await response.text(), 'Hello World')
  assert.equal((await fetch(url + '/unknown')).status, 404)
  assert.equal((await fetch(url, { method: 'POST' })).status, 405)
})

test('04 GraphQL selects records and rejects unknown fields', async t => {
  const url = await serve(t, require('./ASSIGNMENT-04')) + '/graphql'
  const query = '{ hello students { name } getStudent(id: 2) { name } }'
  const result = await (await fetch(url, json('POST', { query }))).json()
  assert.equal(result.data.students.length, 3)
  assert.equal(result.data.getStudent.name, 'Riya')
  const bad = await fetch(url, json('POST', { query: '{ unknown }' }))
  assert.ok((await bad.json()).errors.length)
})

test('05 book CRUD and validation', async t => {
  const url = await serve(t, require('./ASSIGNMENT-05')) + '/books'
  assert.equal((await fetch(url, json('POST', { title: ' ' }))).status, 400)
  const created = await fetch(url, json('POST', { title: 'JS' }))
  assert.equal(created.status, 201)
  const item = url + '/' + (await created.json()).id
  assert.equal((await fetch(item, json('PUT', { title: 'Node' }))).status, 200)
  assert.equal((await (await fetch(item)).json()).title, 'Node')
  assert.equal((await fetch(item, { method: 'DELETE' })).status, 204)
  assert.equal((await fetch(item)).status, 404)
})

test('06 all three HTML pages load', async t => {
  const url = await serve(t, require('./ASSIGNMENT-06'))
  for (const page of ['Home', 'About', 'Contact']) {
    const route = page === 'Home' ? '/' : '/' + page.toLowerCase()
    assert.ok((await (await fetch(url + route)).text()).includes('<h1>' + page + '</h1>'))
  }
  assert.equal((await fetch(url + '/database.js')).status, 404)
})

test('07–09 database setup, repeatable samples and student CRUD',
  { skip: !process.env.FSD_TEST_URI }, async t => {
    const client = new MongoClient(process.env.FSD_TEST_URI, { serverSelectionTimeoutMS: 5000 })
    await client.connect()
    const db = client.db('fsd_test_' + new ObjectId())
    t.after(async () => {
      try { await db.dropDatabase() } finally { await client.close() }
    })
    await require('./ASSIGNMENT-07')(db)
    await require('./ASSIGNMENT-08')(db)
    await require('./ASSIGNMENT-08')(db)
    const students = db.collection('students')
    const url = await serve(t, require('./ASSIGNMENT-09/app')(students)) + '/students'
    assert.equal((await (await fetch(url)).json()).length, 4)
    assert.equal((await students.findOne({ rollno: 301 })).age, 21)
    assert.equal((await fetch(url + '/invalid')).status, 400)
    assert.equal((await fetch(url, json('POST', { name: ' ', age: 19 }))).status, 400)
    const created = await fetch(url, json('POST', { name: 'Anita', age: 19 }))
    assert.equal(created.status, 201)
    const item = url + '/' + (await created.json())._id
    assert.equal((await fetch(item, json('PUT', { name: 'Anita', age: 20 }))).status, 200)
    assert.equal((await (await fetch(item)).json()).age, 20)
    assert.equal((await fetch(item, { method: 'DELETE' })).status, 204)
    assert.equal((await fetch(item)).status, 404)
  })
