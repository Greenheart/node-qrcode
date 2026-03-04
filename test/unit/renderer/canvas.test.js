const test = require('node:test').test
const { Canvas, createCanvas } = require('canvas')
const QRCode = require('#core/qrcode.js')
const CanvasRenderer = require('#renderer/canvas.js')

test('CanvasRenderer interface', function (t) {
  t.assert.deepStrictEqual(typeof CanvasRenderer.render, 'function',
    'Should have render function')

  t.assert.deepStrictEqual(typeof CanvasRenderer.renderToDataURL, 'function',
    'Should have renderToDataURL function')
})

test('CanvasRenderer render', function (t) {
  // Mock document object
  global.document = {
    createElement: function (el) {
      if (el === 'canvas') {
        return createCanvas(200, 200)
      }
    }
  }

  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let canvasEl

  t.assert.doesNotThrow(function () { canvasEl = CanvasRenderer.render(sampleQrData) },
    'Should not throw if canvas is not provided')

  t.assert.ok(canvasEl instanceof Canvas,
    'Should return a new canvas object')

  t.assert.doesNotThrow(function () {
    canvasEl = CanvasRenderer.render(sampleQrData, {
      margin: 10,
      scale: 1
    })
  }, 'Should not throw with options param')

  // modules: 25, margins: 10 * 2, scale: 1
  t.assert.strictEqual(canvasEl.width, 25 + 10 * 2,
    'Should have correct size')

  t.assert.strictEqual(canvasEl.width, canvasEl.height,
    'Should be a square image')

  global.document = undefined

  t.assert.throws(function () { canvasEl = CanvasRenderer.render(sampleQrData) },
    'Should throw if canvas cannot be created')
})

test('CanvasRenderer render to provided canvas', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  const canvasEl = createCanvas(200, 200)

  t.assert.doesNotThrow(function () { CanvasRenderer.render(sampleQrData, canvasEl) },
    'Should not throw with only qrData and canvas param')

  t.assert.doesNotThrow(function () {
    CanvasRenderer.render(sampleQrData, canvasEl, {
      margin: 10,
      scale: 1
    })
  }, 'Should not throw with options param')

  // modules: 25, margins: 10 * 2, scale: 1
  t.assert.strictEqual(canvasEl.width, 25 + 10 * 2,
    'Should have correct size')

  t.assert.strictEqual(canvasEl.width, canvasEl.height,
    'Should be a square image')
})

test('CanvasRenderer renderToDataURL', function (t) {
  // Mock document object
  global.document = {
    createElement: function (el) {
      if (el === 'canvas') {
        return createCanvas(200, 200)
      }
    }
  }

  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let url

  t.assert.doesNotThrow(function () { url = CanvasRenderer.renderToDataURL(sampleQrData) },
    'Should not throw if canvas is not provided')

  t.assert.doesNotThrow(function () {
    url = CanvasRenderer.renderToDataURL(sampleQrData, {
      margin: 10,
      scale: 1,
      type: 'image/png'
    })
  }, 'Should not throw with options param')

  t.assert.deepStrictEqual(typeof url, 'string',
    'Should return a string')

  t.assert.strictEqual(url.split(',')[0], 'data:image/png;base64',
    'Should have correct header')

  const b64png = url.split(',')[1]
  t.assert.strictEqual(b64png.length % 4, 0,
    'Should have a correct length')

  global.document = undefined
})

test('CanvasRenderer renderToDataURL to provided canvas', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  const canvasEl = createCanvas(200, 200)
  let url

  t.assert.doesNotThrow(function () {
    url = CanvasRenderer.renderToDataURL(sampleQrData, canvasEl)
  }, 'Should not throw with only qrData and canvas param')

  t.assert.doesNotThrow(function () {
    url = CanvasRenderer.renderToDataURL(sampleQrData, canvasEl, {
      margin: 10,
      scale: 1,
      type: 'image/png'
    })
  }, 'Should not throw with options param')

  t.assert.deepStrictEqual(typeof url, 'string',
    'Should return a string')

  t.assert.strictEqual(url.split(',')[0], 'data:image/png;base64',
    'Should have correct header')

  const b64png = url.split(',')[1]
  t.assert.strictEqual(b64png.length % 4, 0,
    'Should have a correct length')
})

test('CanvasRenderer renderToBlob', function (t) {
  // Mock document object
  global.document = {
    createElement: function (el) {
      if (el === 'canvas') {
        const canvas = createCanvas(200, 200)

        // The `HTMLCanvas` element has a `toBlob()` method
        // to export content as image bytes. The equivalent
        // methos in `canvas` library is the `toBuffer()`.
        canvas.toBlob = (cb, mimeType, config) => {
          const buffer = canvas.toBuffer(mimeType, config)
          const blob = new Blob([buffer], { type: mimeType })
          cb(blob)
        }

        return canvas
      }
    }
  }

  t.plan(6)

  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let imageBlob

  t.assert.doesNotThrow(function () { CanvasRenderer.renderToBlob((blob) => {}, sampleQrData) },
    'Should not throw if canvas is not provided')

  t.assert.doesNotThrow(function () {
    CanvasRenderer.renderToBlob((blob) => {
      imageBlob = blob

      t.assert.ok(imageBlob instanceof Blob,
        'Should return a Blob object')

      t.assert.strictEqual(imageBlob.toString('base64'), '[object Blob]',
        'Blob data cannot be converted to base64 encoding')

      t.assert.strictEqual(imageBlob.size % 4, 0,
        'Should have a correct size')

      t.assert.strictEqual(imageBlob.type, 'image/png',
        'Should have a correct type value')
    }, sampleQrData, {
      margin: 10,
      scale: 1,
      type: 'image/png'
    })
  }, 'Should not throw with options param')

  global.document = undefined
})
