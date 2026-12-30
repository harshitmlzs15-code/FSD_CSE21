const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const { once } = require('node:events')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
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
  const log = execFileSync(process.execPath, ['01-events.js']).toString()
  assert.match(log, /Start\nRegistered: Harshit\nEnd\nNext tick/)
})

test('02 notes are updated and removed', () => {
  const log = execFileSync(process.execPath, ['02-files.js']).toString()
  assert.match(log, /Topic: File CRUD/)
  assert.match(log, /Remaining files: \[\]/)
})

test('03 HTTP body, header and errors', async t => {
  const url = await serve(t, require('./03-http'))
  const response = await fetch(url)
  assert.match(response.headers.get('content-type'), /text\/plain/)
  assert.equal(await response.text(), 'Hello World')
  assert.equal((await fetch(url + '/unknown')).status, 404)
  assert.equal((await fetch(url, { method: 'POST' })).status, 405)
})

test('04 GraphQL selects records and rejects unknown fields', async t => {
  const url = await serve(t, require('./04-graphql')) + '/graphql'
  const query = '{ hello students { name } getStudent(id: 2) { name } }'
  const result = await (await fetch(url, json('POST', { query }))).json()
  assert.equal(result.data.students.length, 3)
  assert.equal(result.data.getStudent.name, 'Riya')
  const bad = await fetch(url, json('POST', { query: '{ unknown }' }))
  assert.ok((await bad.json()).errors.length)
})

test('05 book CRUD and validation', async t => {
  const url = await serve(t, require('./05-books')) + '/books'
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
  const url = await serve(t, require('./06-pages'))
  for (const page of ['Home', 'About', 'Contact']) {
    const route = page === 'Home' ? '/' : '/' + page.toLowerCase()
    assert.ok((await (await fetch(url + route)).text()).includes('<h1>' + page + '</h1>'))
  }
  assert.equal((await fetch(url + '/database.js')).status, 404)
})

test('06 upload requires login and saves exactly one file', async t => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'fsd-upload-'))
  t.after(() => fs.rm(folder, { recursive: true, force: true }))
  const password = new ObjectId().toString()
  const url = await serve(t, require('./06-upload')(password, folder)) + '/upload'
  const headers = { Authorization: 'Basic ' + Buffer.from('student:' + password).toString('base64') }
  const body = new FormData()
  body.append('document', new Blob(['CSE 21']), 'notes.txt')
  assert.equal((await fetch(url, { method: 'POST', body })).status, 401)
  assert.equal((await fetch(url, { method: 'POST', headers, body })).status, 403)
  headers['X-Lab-Upload'] = '1'
  assert.equal((await fetch(url, { method: 'POST', headers, body })).status, 201)
  const files = await fs.readdir(folder)
  assert.equal(files.length, 1)
  assert.equal(await fs.readFile(path.join(folder, files[0]), 'utf8'), 'CSE 21')
})

test('07–09 database setup, repeatable samples and student CRUD',
  { skip: !process.env.FSD_TEST_URI }, async t => {
    const client = new MongoClient(process.env.FSD_TEST_URI, { serverSelectionTimeoutMS: 5000 })
    await client.connect()
    const db = client.db('fsd_test_' + new ObjectId())
    t.after(async () => {
      try { await db.dropDatabase() } finally { await client.close() }
    })
    await require('./07-setup')(db)
    await require('./08-crud')(db)
    await require('./08-crud')(db)
    const students = db.collection('students')
    const url = await serve(t, require('./09-students')(students)) + '/students'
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
