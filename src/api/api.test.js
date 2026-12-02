import { describe, it, expect, vi, afterEach } from 'vitest'
import { createApi, createLocalApi, createHttpApi } from './index.js'

describe('API factory & uploadImage adapter', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('switches between local and HTTP API via VITE_API_BASE_URL', () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    const local = createApi({
      getDb: () => ({ users: [], listings: [], favs: {}, convs: [], orders: [], reports: [], saved: [] }),
      upd: () => {},
    })
    expect(typeof local.uploadImage).toBe('function')

    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com')
    const http = createApi({ getToken: () => 'test-token' })
    expect(typeof http.uploadImage).toBe('function')
  })

  it('localApi.uploadImage returns string URLs as-is and reads blobs/files', async () => {
    vi.stubGlobal(
      'FileReader',
      class {
        readAsDataURL(blob) {
          Promise.resolve().then(() => {
            this.result = `data:${blob.type || 'application/octet-stream'};base64,aGVsbG8=`
            this.onload?.({ target: this })
          })
        }
      }
    )

    const api = createLocalApi({
      getDb: () => ({ users: [], listings: [], favs: {}, convs: [], orders: [], reports: [], saved: [] }),
      upd: () => {},
    })

    await expect(api.uploadImage('https://cdn.example.com/img.jpg')).resolves.toEqual({
      url: 'https://cdn.example.com/img.jpg',
    })

    const file = new File(['hello'], 'photo.jpg', { type: 'image/jpeg' })
    const res = await api.uploadImage(file)
    expect(res.url).toMatch(/^data:image\/jpeg;base64,/)
  })

  it('httpApi.uploadImage posts FormData with bearer token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ url: 'https://cdn.example.com/uploaded.jpg' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const api = createHttpApi({
      baseUrl: 'https://api.example.com/',
      getToken: () => 'secret-token',
    })

    const file = new File(['img-bytes'], 'item.jpg', { type: 'image/jpeg' })
    const result = await api.uploadImage(file)

    expect(result).toEqual({ url: 'https://cdn.example.com/uploaded.jpg' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.example.com/uploads/image')
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer secret-token')
    expect(init.body).toBeInstanceOf(FormData)
  })
})
