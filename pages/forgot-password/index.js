import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { parse } from 'cookie';
import { Alert, Button, Divider, TextField } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import AuthShell from '@/components/AuthShell';
import { fieldSx, labelSlotProps, primaryBtnSx, secondaryBtnSx } from '@/components/authStyles';

export async function getServerSideProps({ req }) {
    const { ResumeToken } = parse(req.headers.cookie || '');

    if (ResumeToken) {
        return { redirect: { destination: '/', permanent: false } };
    }
    return { props: {} };
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const ForgotPassword = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null); // { severity, message }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const value = email.trim();
        if (!value) return setError('Email is required');
        if (!isValidEmail(value)) return setError('Enter a valid email address');

        setLoading(true);
        setResult(null);
        try {
            // NEXT_PUBLIC_API_URL = backend address, must end with "/" (see .env.example)
            //   local: http://localhost:8080/  |  deployed: https://cv-builder-backend-1syk.onrender.com/
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}forgotPassword`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: value }),
            });
            const data = await res.json();
            if (data?.success === true) {
                setResult({ severity: 'success', message: data.msg });
            } else {
                // success === false is a real answer from the reset API; anything else
                // means the backend does not support password reset (yet)
                setResult({
                    severity: 'error',
                    message: data?.success === false && data?.msg
                        ? data.msg
                        : 'Password reset is not available right now. Please try again later.',
                });
            }
        } catch {
            setResult({ severity: 'error', message: 'Something went wrong. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const sent = result?.severity === 'success';

    return (
        <AuthShell
            brandTitle="Forgot your password?"
            brandSubtitle="It happens. We will email you a link to set a new one."
            formTitle="Reset password"
            formSubtitle="Enter the email you signed up with. The link works for 15 minutes."
            onSubmit={handleSubmit}
        >
            {result && (
                <Alert severity={result.severity} sx={{ mt: 2 }}>
                    {result.message}
                    {sent && ' Check your inbox and spam folder.'}
                </Alert>
            )}

            <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                }}
                error={!!error}
                helperText={error}
                margin="normal"
                sx={{ ...fieldSx, mb: 2 }}
                slotProps={labelSlotProps}
                fullWidth
                required
            />

            <Button
                type="submit"
                variant="contained"
                size="large"
                loading={loading}
                startIcon={<MailOutlineIcon />}
                sx={primaryBtnSx}
            >
                {sent ? 'Send link again' : 'Send reset link'}
            </Button>

            <Divider sx={{ my: { xs: 2, md: 3 } }}>Remembered it?</Divider>

            <Button
                variant="outlined"
                size="large"
                startIcon={<ArrowBackIcon />}
                onClick={() => router.push('/login')}
                sx={secondaryBtnSx}
            >
                Back to log in
            </Button>
        </AuthShell>
    );
};

export default ForgotPassword;
