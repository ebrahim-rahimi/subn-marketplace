// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Sell } from './SellPage.jsx'
import { useC } from '../../state/StoreContext.js'

vi.mock('../../state/StoreContext.js', () => ({
  useC: vi.fn(),
}))

describe('Sell listing creation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('submits a valid listing after photo upload', async () => {
    const createListing = vi.fn().mockResolvedValue({})
    const uploadImage = vi.fn().mockResolvedValue({ url: 'https://cdn.example.com/bike.jpg' })
    const toast = vi.fn()
    const go = vi.fn()

    useC.mockReturnValue({
      db: { listings: [] },
      me: { id: 'u1', city: 'Berlin', role: 'user' },
      api: { createListing, uploadImage },
      toast,
      go,
    })

    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:mock-url'),
      revokeObjectURL: vi.fn(),
    })
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          this.width = 400
          this.height = 300
        }
        set src(_) {
          setTimeout(() => this.onload && this.onload(), 0)
        }
      }
    )
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ drawImage: vi.fn() }))
    HTMLCanvasElement.prototype.toBlob = vi.fn((cb) =>
      cb(new Blob(['jpeg'], { type: 'image/jpeg' }))
    )

    render(<Sell />)

    const fileInput = screen.getByLabelText(/add photos/i)
    const file = new File(['raw'], 'bike.png', { type: 'image/png' })
    fireEvent.change(fileInput, { target: { files: [file] } })

    await waitFor(() => expect(uploadImage).toHaveBeenCalledTimes(1))

    fireEvent.change(screen.getByLabelText(/title \*/i), { target: { value: 'City Bike' } })
    fireEvent.change(screen.getByLabelText(/description \*/i), {
      target: { value: 'Good condition commuter bike' },
    })

    const catSelect = screen.getByLabelText(/category \*/i)
    fireEvent.change(catSelect, { target: { value: catSelect.options[1].value } })

    const condSelect = screen.getByLabelText(/condition \*/i)
    fireEvent.change(condSelect, { target: { value: condSelect.options[1].value } })

    fireEvent.change(screen.getByLabelText(/price \(€\) \*/i), { target: { value: '150' } })

    fireEvent.click(screen.getByRole('button', { name: /publish/i }))

    await waitFor(() => expect(createListing).toHaveBeenCalledTimes(1))
    expect(createListing.mock.calls[0][0]).toMatchObject({
      title: 'City Bike',
      price: 150,
      city: 'Berlin',
      imgs: ['https://cdn.example.com/bike.jpg'],
    })
    expect(go).toHaveBeenCalledWith(expect.stringMatching(/^\/ad\//))
  })
})
