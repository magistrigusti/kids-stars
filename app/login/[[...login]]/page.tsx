import { SignIn } from '@clerk/nextjs';

export function generateStaticParams() {
  return [
    {
      login: [],
    },
  ];
}

export default function LoginPage() {
  return (
    <main style={authPageStyle}>
      <div style={authShellStyle}>
        <SignIn
          {...(process.env.NEXT_PUBLIC_KINGSTARS_API_ORIGIN
            ? { routing: 'hash' as const }
            : { routing: 'path' as const, path: '/login' })}
          signUpUrl="/register"
          forceRedirectUrl="/training/brain"
        />
      </div>
    </main>
  );
}

const authPageStyle = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  background: 'var(--auth-page-bg, #f6fbff)',
} satisfies React.CSSProperties;

const authShellStyle = {
  display: 'flex',
  width: '100%',
  flexDirection: 'column',
  alignItems: 'center',
} satisfies React.CSSProperties;
