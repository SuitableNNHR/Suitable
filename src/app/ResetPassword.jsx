// Add imports
import { useState } from 'react';
import { supabase } from '../lib/supabase';
export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const handleReset = async (e) => {
	e.preventDefault();
	const { error } =
  	await supabase.auth.updateUser({
    	password,
  	});
	if (error) {
  	setMessage(error.message);
  	return;
	}
	setMessage(
  	'Password updated successfully.'
	);
  };
  return (
	<div className="auth-card">
  	<h1>Create New Password</h1>
  	<form onSubmit={handleReset}>
    	<input
      	type="password"
      	placeholder="New password"
      	value={password}
      	onChange={(e) =>
        	setPassword(e.target.value)
      	}
    	/>
    	<button type="submit">
      	Update Password
    	</button>
  	</form>
  	{message && <p>{message}</p>}
	</div>
  );
}
