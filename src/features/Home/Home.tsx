import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@hooks/redux'
import { logout } from '@/features/Auth/authSlice'
import { api } from '@api/client'
import './home.scss'

const Home = () => {
    const dispatch = useAppDispatch()
    const user = useAppSelector(s => s.auth.user)
    const [products, setProducts] = useState([])

    useEffect(() => {
        const fetchProducts = async () => {
            try{
                const response = await api.get('/product_app/products')
                console.log('Fetched products:', response.data)
                setProducts(response.data.results || [])
            } catch (error) {
                console.error('Error fetching products:', error)
                setProducts([])
            }
        }

        fetchProducts()
    }, [])

  return (
    <div className='home-page' style={{ padding: 24 }}>
      <ul>
        {products.map((p: any) => (
          <li key={p.id} style={{ textAlign: 'left' }}>
            {p.name} - ${p.price}
          </li>
        ))}
      </ul>
      <button className='logout-button btn btn-danger' onClick={() => dispatch(logout())}>Logout</button>
    </div>
  )
}
export default Home