import { Navigate } from 'react-router-dom'
import { ReactNode } from 'react'
import { useAppSelector } from '@hooks/redux'

interface Props {
  children: ReactNode
}
const ProtectedRoute = ({ children }: Props) => {
  const access = useAppSelector(s => s.auth.accessToken)
  if (!access) return <Navigate to="/" replace />
  return <>{children}</>
}
export default ProtectedRoute