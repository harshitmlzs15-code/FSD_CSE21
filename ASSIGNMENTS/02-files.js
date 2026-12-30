const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')

async function manageNotes() {
  // Work in a new directory so a previous notes file is never overwritten.
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'cse21-'))
  const file = path.join(folder, 'notes.txt')
  try {
    await fs.writeFile(file, 'FSD Workshop I\n')
    console.log('Read:', await fs.readFile(file, 'utf8'))
    await fs.appendFile(file, 'Topic: File CRUD\n')
    console.log('Updated:', await fs.readFile(file, 'utf8'))
    await fs.unlink(file)
    console.log('Remaining files:', await fs.readdir(folder))
  } finally {
    await fs.rm(folder, { recursive: true, force: true })
  }
}

manageNotes().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
