import { render, screen, fireEvent } from '@testing-library/react'
import { DashboardHeader } from './header'

describe('DashboardHeader', () => {
    const mockUser = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'CLIENT' as any,
        status: 'ACTIVE' as any,
    }

    const mockLogout = jest.fn()

    it('renders user name and role', () => {
        render(<DashboardHeader user={mockUser} handleLogout={mockLogout} />)
        // @ts-ignore
        expect(screen.getByText(/Test User/i)).toBeInTheDocument()
        // @ts-ignore
        expect(screen.getByText(/CLIENT/i)).toBeInTheDocument()
    })

    it('calls handleLogout when logout button is clicked', () => {
        render(<DashboardHeader user={mockUser} handleLogout={mockLogout} />)
        const logoutButton = screen.getByRole('button', { name: /Déconnexion/i })
        fireEvent.click(logoutButton)
        expect(mockLogout).toHaveBeenCalledTimes(1)
    })
})
