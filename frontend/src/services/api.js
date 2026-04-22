import axios from 'axios'

const API_BASE = 'http://localhost:8080/api'

// VULN: Token read directly from localStorage (XSS-stealable)
const getToken = () => localStorage.getItem('token')

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Users
export const getUsers = () => api.get('/users')
export const getUserById = (id) => api.get(`/users/${id}`)
export const searchUsers = (name) => api.get(`/users/search?name=${name}`)  // VULN: no encoding
export const loginUser = (credentials) => api.post('/users/login', credentials)
export const registerUser = (user) => api.post('/users/register', user)
export const deleteUser = (id) => api.delete(`/users/${id}`)
export const updateUser = (id, data) => api.put(`/users/${id}`, data)

// Comments
export const getComments = () => api.get('/comments')
export const postComment = (comment) => api.post('/comments', comment)
export const deleteComment = (id) => api.delete(`/comments/${id}`)

// Products
export const getProducts = () => api.get('/products')
export const getProduct = (id) => api.get(`/products/${id}`)
export const createProduct = (p) => api.post('/products', p)
export const deleteProduct = (id) => api.delete(`/products/${id}`)

// Misc vulnerable endpoints
export const pingHost = (host) => api.get(`/ping?host=${host}`)              // VULN: Command injection
export const readFile = (filename) => api.get(`/files/read?filename=${filename}`) // VULN: Path traversal
export const parseXml = (xml) => api.post('/xml/parse', xml, {
  headers: { 'Content-Type': 'text/plain' }
})
export const redirect = (url) => `${API_BASE}/redirect?url=${url}`           // VULN: Open redirect

export default api
