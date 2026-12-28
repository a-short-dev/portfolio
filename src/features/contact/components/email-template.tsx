interface EmailTemplateProps {
	readonly name: string;
	readonly email: string;
	readonly message: string;
}

export function EmailTemplate({ name, email, message }: EmailTemplateProps) {
	return (
		<div>
			<h1>Inquiry from {name}</h1>
			<h4>Email: {email}</h4>
			<p>{message}</p>
		</div>
	);
}
