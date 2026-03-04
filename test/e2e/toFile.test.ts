const test = require('node:test').test
import type { TestContext } from "node:test" with { "resolution-mode": "import" }
const fs = require('fs')
const path = require('path')
const os = require('os')
const sinon = require('sinon')
const QRCode = require('#lib/index.js')
const Helpers = require('#test/helpers.js')
const StreamMock = require('#test/mocks/writable-stream.js')

test('toFile - no promise available', function (t: TestContext) {
  Helpers.removeNativePromise()
  const fileName = path.join(os.tmpdir(), 'qrimage.png')

  t.assert.throws(function () { QRCode.toFile(fileName, 'some text') },
    'Should throw if a callback is not provided')

  t.assert.throws(function () { QRCode.toFile(fileName, 'some text', {}) },
    'Should throw if a callback is not a function')

  Helpers.restoreNativePromise()
})

test('toFile', function (t: TestContext) {
  const fileName = path.join(os.tmpdir(), 'qrimage.png')

  t.assert.throws(function () { QRCode.toFile('some text', function () {}) },
    'Should throw if path is not provided')

  t.assert.throws(function () { QRCode.toFile(fileName) },
    'Should throw if text is not provided')

  t.assert.strictEqual(typeof QRCode.toFile(fileName, 'some text').then, 'function',
    'Should return a promise')
})

test('toFile png', function (t: TestContext) {
  const fileName = path.join(os.tmpdir(), 'qrimage.png')
  const expectedBase64Output = [
    'iVBORw0KGgoAAAANSUhEUgAAAHQAAAB0CAYAAABUmhYnAAAAAklEQVR4AewaftIAAAKzSU',
    'RBVO3BQW7kQAwEwSxC//9y7h55akCQxvYQjIj/scYo1ijFGqVYoxRrlGKNUqxRijVKsUYp',
    '1ijFGqVYoxRrlGKNUqxRijXKxUNJ+EkqdyShU+mS0Kl0SfhJKk8Ua5RijVKsUS5epvKmJD',
    'yh8iaVNyXhTcUapVijFGuUiw9Lwh0qdyShU+mS0Kl0Kk8k4Q6VTyrWKMUapVijXHw5lROV',
    'kyR0Kt+sWKMUa5RijXIxTBI6lS4JkxVrlGKNUqxRLj5M5Tcl4UTlCZW/pFijFGuUYo1y8b',
    'Ik/KQkdCpdEjqVLgmdykkS/rJijVKsUYo1ysVDKt9M5UTlmxRrlGKNUqxRLh5Kwh0qXRJ+',
    'UxLuULkjCZ3KJxVrlGKNUqxRLh5S6ZLQqXRJ6FS6JHQqXRKeSEKn0iWhUzlJwolKl4QTlS',
    'eKNUqxRinWKBe/LAmdSpeETuUkCZ1Kl4QTlS4Jd6h0SehUuiS8qVijFGuUYo1y8WFJ6FS6',
    'JJyofFISOpVOpUtCp3KicqLypmKNUqxRijXKxYep3JGEE5UuCZ3KHSp3qHRJ6FR+U7FGKd',
    'YoxRol/scXS8ITKidJeEKlS8KJyhPFGqVYoxRrlIuHkvCTVE5U7kjCicpJEk6S8JOKNUqx',
    'RinWKBcvU3lTEu5IwolKp/KEyh1J6FTeVKxRijVKsUa5+LAk3KHyJpWTJHQqdyShU/lNxR',
    'qlWKMUa5SLL6fSJaFLwhNJeCIJP6lYoxRrlGKNcvHlknCicpKEE5UuCSdJOFHpktCpPFGs',
    'UYo1SrFGufgwlZ+k0iWhU+lUnlDpktCpdEnoVN5UrFGKNUqxRrl4WRL+EpU7ktCpdCpdEj',
    'qVO5LQqTxRrFGKNUqxRon/scYo1ijFGqVYoxRrlGKNUqxRijVKsUYp1ijFGqVYoxRrlGKN',
    'UqxRijXKP0OHEepgrecVAAAAAElFTkSuQmCC'].join('')

  t.plan(8)

  QRCode.toFile(fileName, 'i am a pony!', {
    errorCorrectionLevel: 'L'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no error')

    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name')
    })

    fs.readFile(fileName, function (err: Error, buffer: Buffer) {
      if (err) throw err

      t.assert.strictEqual(buffer.toString('base64'), expectedBase64Output,
        'Should write correct content')
    })
  })

  QRCode.toFile(fileName, 'i am a pony!', {
    errorCorrectionLevel: 'L',
    type: 'png'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no errors if file type is specified')
  })

  QRCode.toFile(fileName, 'i am a pony!', {
    errorCorrectionLevel: 'L'
  }).then(function () {
    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name (promise)')
    })

    fs.readFile(fileName, function (err: Error, buffer: Buffer) {
      if (err) throw err

      t.assert.strictEqual(buffer.toString('base64'), expectedBase64Output,
        'Should write correct content (promise)')
    })
  })

  const fsStub = sinon.stub(fs, 'createWriteStream')
  fsStub.returns(new StreamMock().forceErrorOnWrite())

  QRCode.toFile(fileName, 'i am a pony!', {
    errorCorrectionLevel: 'L'
  }, function (err: Error) {
    t.assert.ok(err, 'There should be an error')
  })

  QRCode.toFile(fileName, 'i am a pony!', {
    errorCorrectionLevel: 'L'
  }).catch(function (err: Error) {
    t.assert.ok(err, 'Should catch an error (promise)')
  })

  fsStub.restore()
})

test('toFile svg', function (t: TestContext) {
  const fileName = path.join(os.tmpdir(), 'qrimage.svg')
  const expectedOutput = fs.readFileSync(
    path.join(__dirname, '/svg.expected.out'), 'UTF-8')

  t.plan(6)

  QRCode.toFile(fileName, 'http://www.google.com', {
    errorCorrectionLevel: 'H'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no error')

    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name')
    })

    fs.readFile(fileName, 'utf8', function (err: Error, content: string) {
      if (err) throw err
      t.assert.strictEqual(content, expectedOutput,
        'Should write correct content')
    })
  })

  QRCode.toFile(fileName, 'http://www.google.com', {
    errorCorrectionLevel: 'H',
    type: 'svg'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no errors if file type is specified')
  })

  QRCode.toFile(fileName, 'http://www.google.com', {
    errorCorrectionLevel: 'H'
  }).then(function () {
    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name (promise)')
    })

    fs.readFile(fileName, 'utf8', function (err: Error, content: string) {
      if (err) throw err
      t.assert.strictEqual(content, expectedOutput,
        'Should write correct content (promise)')
    })
  })
})

test('toFile utf8', function (t: TestContext) {
  const fileName = path.join(os.tmpdir(), 'qrimage.txt')
  const expectedOutput = [
    '                                 ',
    '                                 ',
    '    █▀▀▀▀▀█ █ ▄█  ▀ █ █▀▀▀▀▀█    ',
    '    █ ███ █ ▀█▄▀▄█ ▀▄ █ ███ █    ',
    '    █ ▀▀▀ █ ▀▄ ▄ ▄▀ █ █ ▀▀▀ █    ',
    '    ▀▀▀▀▀▀▀ ▀ ▀ █▄▀ █ ▀▀▀▀▀▀▀    ',
    '    ▀▄ ▀▀▀▀█▀▀█▄ ▄█▄▀█ ▄█▄██▀    ',
    '    █▄ ▄▀▀▀▄▄█ █▀▀▄█▀ ▀█ █▄▄█    ',
    '    █▄ ▄█▄▀█▄▄  ▀ ▄██▀▀ ▄  ▄▀    ',
    '    █▀▄▄▄▄▀▀█▀▀█▀▀▀█ ▀ ▄█▀█▀█    ',
    '    ▀ ▀▀▀▀▀▀███▄▄▄▀ █▀▀▀█ ▀█     ',
    '    █▀▀▀▀▀█ █▀█▀▄ ▄▄█ ▀ █▀ ▄█    ',
    '    █ ███ █ █ █ ▀▀██▀███▀█ ██    ',
    '    █ ▀▀▀ █  █▀ ▀ █ ▀▀▄██ ███    ',
    '    ▀▀▀▀▀▀▀ ▀▀▀  ▀▀ ▀    ▀  ▀    ',
    '                                 ',
    '                                 '].join('\n')

  t.plan(6)

  QRCode.toFile(fileName, 'http://www.google.com', function (err: Error) {
    t.assert.ok(!err, 'There should be no error')

    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name')
    })

    fs.readFile(fileName, 'utf8', function (err: Error, content: string) {
      if (err) throw err
      t.assert.strictEqual(content, expectedOutput,
        'Should write correct content')
    })
  })

  QRCode.toFile(fileName, 'http://www.google.com', {
    errorCorrectionLevel: 'M',
    type: 'utf8'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no errors if file type is specified')
  })

  QRCode.toFile(fileName, 'http://www.google.com')
    .then(function () {
      fs.stat(fileName, function (err: Error) {
        t.assert.ok(!err,
          'Should save file with correct file name (promise)')
      })

      fs.readFile(fileName, 'utf8', function (err: Error, content: string) {
        if (err) throw err
        t.assert.strictEqual(content, expectedOutput,
          'Should write correct content (promise)')
      })
    })
})

test('toFile manual segments', function (t: TestContext) {
  const fileName = path.join(os.tmpdir(), 'qrimage.txt')
  const segs = [
    { data: 'ABCDEFG', mode: 'alphanumeric' },
    { data: '0123456', mode: 'numeric' }
  ]
  const expectedOutput = [
    '                             ',
    '                             ',
    '    █▀▀▀▀▀█ ██▀██ █▀▀▀▀▀█    ',
    '    █ ███ █  █▀█▄ █ ███ █    ',
    '    █ ▀▀▀ █ █ ▄ ▀ █ ▀▀▀ █    ',
    '    ▀▀▀▀▀▀▀ █▄█▄▀ ▀▀▀▀▀▀▀    ',
    '    ▀██ ▄▀▀▄█▀▀▀▀██▀▀▄ █▀    ',
    '     ▀█▀▀█▀█▄ ▄ ▄█▀▀▀█▀      ',
    '    ▀ ▀▀▀ ▀ ▄▀ ▄ ▄▀▄  ▀▄     ',
    '    █▀▀▀▀▀█ ▄  █▀█ ▀▀▀▄█▄    ',
    '    █ ███ █  █▀▀▀ ██▀▀ ▀▀    ',
    '    █ ▀▀▀ █ ██  ▄▀▀▀▀▄▀▀█    ',
    '    ▀▀▀▀▀▀▀ ▀    ▀▀▀▀ ▀▀▀    ',
    '                             ',
    '                             '].join('\n')
  t.plan(3)

  QRCode.toFile(fileName, segs, {
    errorCorrectionLevel: 'L'
  }, function (err: Error) {
    t.assert.ok(!err, 'There should be no errors if text is not string')

    fs.stat(fileName, function (err: Error) {
      t.assert.ok(!err,
        'Should save file with correct file name')
    })

    fs.readFile(fileName, 'utf8', function (err: Error, content: string) {
      if (err) throw err
      t.assert.strictEqual(content, expectedOutput,
        'Should write correct content')
    })
  })
})
