const test = require('node:test').test
import type { TestContext } from "node:test" with { "resolution-mode": "import" }

const sinon = require('sinon')
const fs = require('node:fs')
const htmlparser = require('htmlparser2')
const QRCode = require('#core/qrcode.js')
const SvgRenderer = require('#renderer/svg.js')

function getExpectedViewbox (size: number, margin: number) {
  const expectedQrCodeSize = size + margin * 2
  return '0 0 ' + expectedQrCodeSize + ' ' + expectedQrCodeSize
}

type ExpectedTags = { name: string, attribs: {name: string, value: any}[]}[]

function testSvgFragment(t: TestContext, svgFragment: string, expectedTags: ExpectedTags) {
  return new Promise(function (resolve, reject) {
    const parser = new htmlparser.Parser({
      onopentag: function (name, attribs) {
        const tag = expectedTags.shift()!

        t.assert.strictEqual(tag.name, name,
          'Should have a ' + tag.name + ' tag')

        tag.attribs.forEach(function (attr) {
          t.assert.strictEqual(attribs[attr.name], attr.value.toString(),
            'Should have attrib ' + attr.name + ' with value ' + attr.value)
        })
      },

      onend: function () {
        resolve(void 0)
      },

      onerror: function (e) {
        reject(e)
      }
    }, { decodeEntities: true })

    parser.write(svgFragment)
    parser.end()
  })
}

/**
 *
 * @param {import('node:test').TestContext} t
 * @param {any} data
 * @param {*} opts
 * @param {*} expectedTags
 * @returns
 */
function buildTest (t: TestContext, data: any, opts: any, expectedTags: ExpectedTags) {
  const svg = SvgRenderer.render(data, opts)
  return testSvgFragment(t, svg, expectedTags.slice())
}

test('svgrender interface', function (t: TestContext) {
  t.assert.deepStrictEqual(typeof SvgRenderer.render, 'function',
    'Should have render function')

  t.assert.deepStrictEqual(typeof SvgRenderer.renderToFile, 'function',
    'Should have renderToFile function')
})

test('Svg render', function (t) {
  const tests = []

  const data = QRCode.create('sample text', { version: 2 })
  const size = data.modules.size

  tests.push(buildTest(t, data, {
    scale: 4,
    margin: 4,
    color: {
      light: '#ffffff80'
    }
  }, [
    {
      name: 'svg',
      attribs: [
        { name: 'viewbox', value: getExpectedViewbox(size, 4) }
      ]
    },
    {
      name: 'path',
      attribs: [
        { name: 'fill', value: '#ffffff' },
        { name: 'fill-opacity', value: '.50' }
      ]
    },
    {
      name: 'path',
      attribs: [
        { name: 'stroke', value: '#000000' }
      ]
    }
  ]))

  tests.push(buildTest(t, data, {
    scale: 0,
    margin: 8,
    color: {
      light: '#0000',
      dark: '#00000080'
    }
  }, [
    {
      name: 'svg',
      attribs: [
        { name: 'viewbox', value: getExpectedViewbox(size, 8) }
      ]
    },
    {
      name: 'path',
      attribs: [
        { name: 'stroke', value: '#000000' },
        { name: 'stroke-opacity', value: '.50' }
      ]
    }
  ]))

  tests.push(buildTest(t, data, {}, [
    {
      name: 'svg',
      attribs: [
        { name: 'viewbox', value: getExpectedViewbox(size, 4) }
      ]
    },
    { name: 'path', attribs: [{ name: 'fill', value: '#ffffff' }] },
    { name: 'path', attribs: [{ name: 'stroke', value: '#000000' }] }
  ]))

  tests.push(buildTest(t, data, { width: 250 }, [
    {
      name: 'svg',
      attribs: [
        { name: 'width', value: '250' },
        { name: 'height', value: '250' },
        { name: 'viewbox', value: getExpectedViewbox(size, 4) }
      ]
    },
    { name: 'path', attribs: [{ name: 'fill', value: '#ffffff' }] },
    { name: 'path', attribs: [{ name: 'stroke', value: '#000000' }] }
  ]))

  Promise.all(tests).then(function () {

  })
})

test('Svg renderToFile', function (t: TestContext) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  const fileName = 'qrimage.svg'
  let fsStub = sinon.stub(fs, 'writeFile').callsArg(2)

  t.plan(5)

  SvgRenderer.renderToFile(fileName, sampleQrData, function (err: Error) {
    t.assert.ok(!err,
      'Should not generate errors with only qrData param')

    t.assert.strictEqual(fsStub.getCall(0).args[0], fileName,
      'Should save file with correct file name')
  })

  SvgRenderer.renderToFile(fileName, sampleQrData, {
    margin: 10,
    scale: 1
  }, function (err: Error) {
    t.assert.ok(!err,
      'Should not generate errors with options param')

    t.assert.strictEqual(fsStub.getCall(0).args[0], fileName,
      'Should save file with correct file name')
  })

  fsStub.restore()
  fsStub = sinon.stub(fs, 'writeFile').callsArgWith(2, new Error())

  SvgRenderer.renderToFile(fileName, sampleQrData, function (err: Error) {
    t.assert.ok(err,
      'Should fail if error occurs during save')
  })

  fsStub.restore()
})
