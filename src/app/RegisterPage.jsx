const { error } = await supabase.auth.signUp({
  email,
  password,
  options: {
	emailRedirectTo:
	// suitable sp30 whatever scheme name in App.json
  	'suitablesp30://confirm-email',
  },
});
