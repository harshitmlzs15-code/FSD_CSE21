const express = require('express')
const multer = require('multer')
const path = require('node:path')
const os = require('node:os')

function createUploadApp(password, folder) {
  if (!password) throw new Error('Set UPLOAD_PASSWORD before starting the upload lab.')
  const app = express()
  const upload = multer({
    dest: folder,
    limits: { files: 1, fileSize: 5 * 1024 * 1024, fields: 0 }
  })

  // Browser login is checked before any file reaches disk. Local lab only.
  app.use((req, res, next) => {
    const expected = Buffer.from('student:' + password).toString('base64')
    if (req.get('Authorization') === 'Basic ' + expected) return next()
    res.set('WWW-Authenticate', 'Basic realm="CSE 21"')
    res.status(401).send('Sign in to upload')
  })

  app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'upload.html')))
  app.post('/upload', (req, res, next) => {
    if (req.get('X-Lab-Upload') !== '1') return res.sendStatus(403)
    next()
  }, upload.single('document'), (req, res) => {
    if (!req.file) return res.status(400).send('Choose a file')
    res.status(201).send('Saved as ' + req.file.filename)
  })
  app.use((err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).send('Maximum size is 5 MiB')
    if (err instanceof multer.MulterError) return res.status(400).send('Select one file')
    res.status(500).send('Unable to store file')
  })
  return app
}

if (require.main === module) {
  const folder = path.join(os.homedir(), 'fsd-uploads')
  createUploadApp(process.env.UPLOAD_PASSWORD, folder).listen(3010, '127.0.0.1')
}
module.exports = createUploadApp
