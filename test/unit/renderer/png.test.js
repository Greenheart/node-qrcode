const test = require('node:test').test
const PNG = require('pngjs').PNG
const sinon = require('sinon')
const fs = require('fs')
const QRCode = require('#core/qrcode.js')
const PngRenderer = require('#renderer/png.js')
const StreamMock = require('../../mocks/writable-stream.js')

test('PNG renderer interface', function (t) {
  t.assert.deepStrictEqual(typeof PngRenderer.render, 'function',
    'Should have render function')

  t.assert.deepStrictEqual(typeof PngRenderer.renderToDataURL, 'function',
    'Should have renderToDataURL function')

  t.assert.deepStrictEqual(typeof PngRenderer.renderToFile, 'function',
    'Should have renderToFile function')

  t.assert.deepStrictEqual(typeof PngRenderer.renderToFileStream, 'function',
    'Should have renderToFileStream function')
})

test('PNG render', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let png

  t.assert.doesNotThrow(function () { png = PngRenderer.render(sampleQrData) },
    'Should not throw with only qrData param')

  t.assert.ok(png instanceof PNG,
    'Should return an instance of PNG')

  t.assert.strictEqual(png.width, png.height,
    'Should be a square image')

  // modules: 25, margins: 4 * 2, scale: 4
  t.assert.strictEqual(png.width, (25 + 4 * 2) * 4,
    'Should have correct size')

  t.assert.doesNotThrow(function () {
    png = PngRenderer.render(sampleQrData, {
      margin: 10,
      scale: 1
    })
  }, 'Should not throw with options param')

  t.assert.strictEqual(png.width, png.height,
    'Should be a square image')

  // modules: 25, margins: 10 * 2, scale: 1
  t.assert.strictEqual(png.width, 25 + 10 * 2,
    'Should have correct size')
})

test('PNG renderToDataURL', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })

  t.plan(6)

  PngRenderer.renderToDataURL(sampleQrData, function (err, url) {
    t.assert.ok(!err,
      'Should not generate errors with only qrData param')

    t.assert.deepStrictEqual(typeof url, 'string',
      'Should return a string')
  })

  PngRenderer.renderToDataURL(sampleQrData, { margin: 10, scale: 1 },
    function (err, url) {
      t.assert.ok(!err, 'Should not generate errors with options param')

      t.assert.deepStrictEqual(typeof url, 'string',
        'Should return a string')

      t.assert.strictEqual(url.split(',')[0], 'data:image/png;base64',
        'Should have correct header')

      const b64png = url.split(',')[1]
      t.assert.strictEqual(b64png.length % 4, 0,
        'Should have a correct length')
    }
  )
})

test('PNG renderToFile', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  const fileName = 'qrimage.png'
  let fsStub = sinon.stub(fs, 'createWriteStream')
  fsStub.returns(new StreamMock())

  t.plan(5)

  PngRenderer.renderToFile(fileName, sampleQrData, function (err) {
    t.assert.ok(!err,
      'Should not generate errors with only qrData param')

    t.assert.strictEqual(fsStub.getCall(0).args[0], fileName,
      'Should save file with correct file name')
  })

  PngRenderer.renderToFile(fileName, sampleQrData, {
    margin: 10,
    scale: 1
  }, function (err) {
    t.assert.ok(!err,
      'Should not generate errors with options param')

    t.assert.strictEqual(fsStub.getCall(0).args[0], fileName,
      'Should save file with correct file name')
  })

  fsStub.restore()
  fsStub = sinon.stub(fs, 'createWriteStream')
  fsStub.returns(new StreamMock().forceErrorOnWrite())

  PngRenderer.renderToFile(fileName, sampleQrData, function (err) {
    t.assert.ok(err,
      'Should fail if error occurs during save')
  })

  fsStub.restore()
})

test('PNG renderToFileStream', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })

  t.assert.doesNotThrow(function () {
    PngRenderer.renderToFileStream(new StreamMock(), sampleQrData)
  }, 'Should not throw with only qrData param')

  t.assert.doesNotThrow(function () {
    PngRenderer.renderToFileStream(new StreamMock(), sampleQrData, {
      margin: 10,
      scale: 1
    })
  }, 'Should not throw with options param')
})
