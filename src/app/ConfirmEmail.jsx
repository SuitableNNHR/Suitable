import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
export default function ConfirmEmail() {
  const navigate = useNavigate();
  useEffect(() => {
	navigate('/dashboard');
  }, []);
  return (
	<div>
  	Verifying account...
	</div>
  );
}
