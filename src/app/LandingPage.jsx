// First Page user sees
// Add imports
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import '../index.css';
import ksuAvif from '../assets/ksu.avif';
import ksuWebp from '../assets/ksu.webp';
function Landing() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  useEffect(() => {
	async function checkSession() {
  	const {
    	data: { session },
  	} = await supabase.auth.getSession();
  	setSession(session);
  	setLoading(false);
	}
	checkSession();
  }, []);
  if (loading) {
	return (
  	<div className="page-loader">
    	Loading...
  	</div>
	);
  }
  // Already logged in
  if (session) {
	return <Navigate to="/dashboard" replace />;
  }
  return (
	<div className="landing-page">
  	<header className="top-navigation">
    	<Link
      	to="/"
      	className="suitable-brand"
    	>
      	<picture className="brand-icon">
        	<source
          	srcSet="/owl_logo.svg"
          	type="image/svg+xml"
        	/>
        	<img
          	src="/owl_logo.png"
          	alt="Suitable Owl Logo"
          	className="responsive-logo"
        	/>
      	</picture>
      	<span>Suitable</span>
    	</Link>
    	<nav className="navigation-links">
      	<Link to="/login">
        	Login
      	</Link>
      	<Link
        	to="/register"
        	className="register-link"
      	>
        	Register
      	</Link>
    	</nav>
  	</header>
  	<main className="landing-content">
    	<section className="welcome-section">
      	<div className="welcome-text">
        	<p className="section-label">
          	KSU CAMPUS COMPANION
        	</p>
        	<h1>
          	Connect to Campus Life
        	</h1>
        	<p className="welcome-description">
          	Suitable brings campus life
            closer by helping students
            discover activities,
            opportunities, events,
            and connections around
            Kennesaw State University.
        	</p>
        	<div className="landing-buttons">
          	<Link
            	to="/register"
            	className="primary-button"
          	>
            	Get Started
          	</Link>
          	<Link
            	to="/login"
            	className="secondary-button"
          	>
            	Sign In
          	</Link>
        	</div>
      	</div>
      	<div className="campus-image-area">
        	<picture>
          	<source
            	srcSet={ksuAvif}
            	type="image/avif"
          	/>
          	<source
            	srcSet={ksuWebp}
            	type="image/webp"
          	/>
          	<img
            	src="/ksu.png"
            	alt="KSU Campus"
            	className="campus-image"
          	/>
        	</picture>
      	</div>
    	</section>
  	</main>
  	<footer className="landing-footer">
    	Suitable • KSU Campus Connection
  	</footer>
	</div>
  );
}
export default Landing;
