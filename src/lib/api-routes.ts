export const API_VERSION = 'v1'

export function getApiPath(path: string): string {
  return `/api/${API_VERSION}${path}`
}

export const API_ROUTES = {
  // Auth
  LOGIN: getApiPath('/auth/login'),
  REGISTER: getApiPath('/auth/register'),
  LOGOUT: getApiPath('/auth/logout'),
  
  // Rides
  RIDES: getApiPath('/rides'),
  RIDE_DETAIL: (id: string) => getApiPath(`/rides/${id}`),
  RIDE_CANCEL: (id: string) => getApiPath(`/rides/${id}/cancel`),
  
  // Payments
  PAYMENTS: getApiPath('/payments'),
  PAYMENT_REFUND: (id: string) => getApiPath(`/payments/${id}/refund`),
  
  // Driver
  DRIVER_LOCATION: getApiPath('/driver/location'),
  DRIVER_ACCEPT: getApiPath('/driver/accept'),
  
  // Admin
  ADMIN_STATS: getApiPath('/admin/stats'),
  ADMIN_AUDIT: getApiPath('/admin/audit'),
} as const
