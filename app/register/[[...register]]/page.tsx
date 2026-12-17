import { SignUp } from '@clerk/nextjs';

export function generateStaticParams() {
  return [
    {
      register: [],
    },
  ];
}

export default function RegisterPage() {
  return (
    <main style={authPageStyle}>
      <div style={authShellStyle}>
        <SignUp
          {...(process.env.NEXT_PUBLIC_KINGSTARS_API_ORIGIN
            ? { routing: 'hash' as const }
            : { routing: 'path' as const, path: '/register' })}
          signInUrl="/login"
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
