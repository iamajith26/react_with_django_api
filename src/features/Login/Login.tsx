import React, { FormEvent, useState, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@hooks/redux'
import { setLoading, setCredentials, setError } from '@features/Auth/authSlice'
import { useNavigate } from 'react-router-dom'
import { api } from '@api/client'

const Login = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { accessToken, status, error } = useAppSelector(store => store.auth)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    if (accessToken) navigate('/home')
  }, [accessToken, navigate])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    dispatch(setLoading())
    try {
      const { data } = await api.post('/login_app/login', {
        username,
        password,
      })
      // Expecting { access: string; refresh: string }
      if (!data?.access || !data?.refresh) {
        dispatch(setError('Invalid response'))
        return
      }
      dispatch(setCredentials({ access: data.access, refresh: data.refresh }))
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        err?.message ||
        'Login failed'
      dispatch(setError(msg))
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '40px auto' }}>
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <input
          placeholder="Username"
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
          className='form-control'
        />
        <br />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          className='form-control'
        />
        <br />
        <button className='btn btn-primary' type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Logging in...' : 'Login'}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}
export default Login