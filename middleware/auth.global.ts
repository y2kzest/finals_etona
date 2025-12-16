// middleware/auth.global.ts
export default defineNuxtRouteMiddleware((to, from) => {
  // Check if token exists in localStorage
  const token = localStorage.getItem('token')
  const isAuthenticated = !!token

  // If trying to access a page that is NOT the index/login page AND they are not authenticated
  if (to.path !== '/' && !isAuthenticated) {
    // Redirect to the login page (index)
    return navigateTo('/');
  }

  // If trying to access the login page BUT they ARE authenticated
  if (to.path === '/' && isAuthenticated) {
    // Redirect them to the dashboard or home page
    return navigateTo('/dashboard');
  }
});