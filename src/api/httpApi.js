export function createHttpApi({ baseUrl, getToken }) {
  const root = String(baseUrl || '').replace(/\/+$/, '')

  async function req(path, { method = 'GET', body } = {}) {
    const headers = { 'Content-Type': 'application/json' }
    const token = typeof getToken === 'function' ? getToken() : null
    if (token) headers.Authorization = `Bearer ${token}`

    const res = await fetch(`${root}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    const isJson = res.headers.get('content-type')?.includes('application/json')
    const data = isJson ? await res.json() : null

    if (!res.ok) {
      throw new Error(data?.message || data?.error || `Request failed (${res.status})`)
    }
    return data
  }

  return {
    login: ({ email, pw }) => req('/auth/login', { method: 'POST', body: { email, pw } }),
    register: (newUser) => req('/auth/register', { method: 'POST', body: newUser }),
    logout: () => req('/auth/logout', { method: 'POST' }),

    searchListings: (params) => {
      const qs =
        params && typeof params === 'object' && !(params instanceof Function)
          ? '?' + new URLSearchParams(params).toString()
          : ''
      return req(`/listings${qs}`)
    },
    getListing: (id) => req(`/listings/${encodeURIComponent(id)}`),
    createListing: (listing) => req('/listings', { method: 'POST', body: listing }),
    updateListing: (id, patch) =>
      req(`/listings/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
    setListingStatus: (id, status) =>
      req(`/listings/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
    deleteListing: (id) => req(`/listings/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    uploadImage: async (file) => {
      const formData = new FormData()
      formData.append('file', file)

      const headers = {}
      const token = typeof getToken === 'function' ? getToken() : null
      if (token) headers.Authorization = `Bearer ${token}`

      const res = await fetch(`${root}/uploads/image`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: formData,
      })

      const isJson = res.headers.get('content-type')?.includes('application/json')
      const data = isJson ? await res.json() : null

      if (!res.ok) {
        throw new Error(data?.message || data?.error || `Upload failed (${res.status})`)
      }
      return data
    },

    toggleFavorite: (uid, lid) =>
      req(`/users/${encodeURIComponent(uid)}/favorites/${encodeURIComponent(lid)}`, {
        method: 'POST',
      }),
    saveSearch: (savedSearch) => req('/saved-searches', { method: 'POST', body: savedSearch }),
    deleteSavedSearch: (id) =>
      req(`/saved-searches/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    sendMessage: ({ convId, newConv, msg }) =>
      convId
        ? req(`/conversations/${encodeURIComponent(convId)}/messages`, {
            method: 'POST',
            body: { msg },
          })
        : req('/conversations', { method: 'POST', body: { newConv, msg } }),
    markRead: (convId, uid) =>
      req(`/conversations/${encodeURIComponent(convId)}/read`, {
        method: 'POST',
        body: { uid },
      }),
    archiveConversation: (convId) =>
      req(`/conversations/${encodeURIComponent(convId)}/archive`, { method: 'POST' }),

    placeOrder: (order) => req('/orders', { method: 'POST', body: order }),
    advanceOrder: (orderId, nextStatus) =>
      req(`/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      }),
    cancelOrder: (orderId) =>
      req(`/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST' }),

    updateProfile: (uid, patch) =>
      req(`/users/${encodeURIComponent(uid)}`, { method: 'PATCH', body: patch }),
    exportData: (uid) => req(`/users/${encodeURIComponent(uid)}/export`),
    deleteAccount: (uid) => req(`/users/${encodeURIComponent(uid)}`, { method: 'DELETE' }),

    createReport: (report) => req('/reports', { method: 'POST', body: report }),
    setUserStatus: (uid, status) =>
      req(`/admin/users/${encodeURIComponent(uid)}/status`, {
        method: 'PATCH',
        body: { status },
      }),
    resolveReport: (reportId, status) =>
      req(`/admin/reports/${encodeURIComponent(reportId)}`, {
        method: 'PATCH',
        body: { status },
      }),
  }
}
