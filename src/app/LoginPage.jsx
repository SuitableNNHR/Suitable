// Add imports
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LockKeyhole, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [emailAuth, setEmailAuth] = useState('');
  const [emailUrl, setEmailUrl] = useState('');
  const [emailKey, setEmailKey] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleLogin = async (e) => {
	e.preventDefault();
	setLoading(true);
	setError('');
	try {
  	const { error } =
    	await supabase.auth.signInWithPassword({
      	email: email.trim().toLowerCase(),
      	password,
    	});
  	if (error) {
    	throw error;
  	}
  	navigate('/DashBoardPage');
	} catch (err) {
  	setError(err.message || 'Login failed');
	} finally {
  	setLoading(false);
	}
  };
  const handleForgotPassword = async () => {
	if (!email) {
  	setError(
    	'Please enter your email address first.'
  	);
  	return;
	}
	const { error } =
  	await supabase.auth.resetPasswordForEmail(
    	email,
    	{
      	redirectTo:
      	    // suitable sp30 whatever scheme name in App.json
        	'suitable://reset-password',
    	}
  	);
	if (error) {
  	setError(error.message);
  	return;
	}
	alert(
  	'Password reset email sent. Check your inbox.'
	);
  };
  return (
	<main className="auth-page">
  	<section className="auth-card">
    	<Link to="/" className="auth-brand">
      	<span className="auth-brand-icon">
        	<GraduationCap size={25} />
      	</span>
      	<span>Suitable</span>
    	</Link>
    	<div className="auth-heading">
      	<p className="auth-eyebrow">
        	KSU CAMPUS COMMUNITY
      	</p>
      	<h1>Welcome Back!</h1>
      	<p>
        	Sign in to explore your campus
        	community.
      	</p>
    	</div>
    	{error && (
      	<div
        	className="auth-error"
        	role="alert"
      	>
        	{error}
      	</div>
    	)}
    	<form
      	className="auth-form"
      	onSubmit={handleLogin}
    	>
      	<label htmlFor="email">
        	Email Address
      	</label>
      	<div className="auth-input-wrap">
        	<Mail size={18} />
        	<input
          	id="email"
          	type="email"
          	placeholder="you@students.kennesaw.edu"
          	value={email}
          	onChange={(e) =>
            	setEmail(e.target.value)
          	}
          	required
        	/>
      	</div>
      	<label htmlFor="password">
        	Password
      	</label>
      	<div className="auth-input-wrap">
        	<LockKeyhole size={18} />
        	<input
          	id="password"
          	type="password"
          	placeholder="Enter password"
          	value={password}
          	onChange={(e) =>
            	setPassword(e.target.value)
          	}
          	required
        	/>
      	</div>
      	<button
        	type="submit"
        	className="auth-submit"
        	disabled={loading}
      	>
        	{loading
          	? 'Signing In...'
          	: 'Log In'}
      	</button>
    	</form>
    	<button
      	onClick={handleForgotPassword}
      	className="auth-link-button"
    	>
      	Forgot Password?
    	</button>
    	<p className="auth-switch">
      	New to Suitable?{' '}
      	<Link to="/RegisterPage">
        	Create an account
      	</Link>
    	</p>
    	<Link
      	to="/"
      	className="auth-back"
    	>
      	Back to home
    	</Link>
  	</section>
	</main>
  );
}
export default LoginPage;
