// Route setup
<Routes>
  <Route
	path="/"
	element={<Landing />}
  />
  <Route
	path="/login"
	element={<LoginPage />}
  />
  <Route
	path="/register"
	element={<RegisterPage />}
  />
  <Route
	path="/reset-password"
	element={<ResetPassword />}
  />
  <Route
	path="/dashboard"
	element={
  	<ProtectedRoute>
    	<Dashboard />
  	</ProtectedRoute>
	}
  />
</Routes>
