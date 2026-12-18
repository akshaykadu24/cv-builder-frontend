import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { Alert, Button, Divider, IconButton, InputAdornment, TextField } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockResetIcon from '@mui/icons-material/LockReset';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AuthShell from '@/components/AuthShell';
import { fieldSx, labelSlotProps, primaryBtnSx, secondaryBtnSx } from '@/components/authStyles';

export async function getServerSideProps({ query }) {
    return { props: { token: typeof query.token === 'string' ? query.token : '' } };
}

const MIN_LENGTH = 6;

const ResetPassword = ({ token }) => {
    const router = useRouter();
    const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null); // { severity, message }

    const handleChange = ({ target: { name, value } }) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const next = {};
        if (!formData.password) next.password = 'Password is required';
        else if (formData.password.length < MIN_LENGTH) next.password = `Use at least ${MIN_LENGTH} characters`;
        if (formData.confirmPassword !== formData.password) next.confirmPassword = 'Passwords do not match';

        setErrors(next);
        return !Object.keys(next).length;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setResult(null);
        try {
            // NEXT_PUBLIC_API_URL = backend address, must end with "/" (see .env.example)
            //   local: http://localhost:8080/  |  deployed: https://cv-builder-backend-1syk.onrender.com/
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}resetPassword`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password: formData.password }),
            });
            const data = await res.json();

            if (data?.success) {
                setResult({ severity: 'success', message: `${data.msg} Taking you to the login page...` });
                setTimeout(() => router.push('/login'), 2000);
                return;
            }
            setResult({
                severity: 'error',
                message: data?.success === false && data?.msg
                    ? data.msg
                    : 'Password reset is not available right now. Please try again later.',
            });
        } catch {
            setResult({ severity: 'error', message: 'Something went wrong. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const passwordSlotProps = {
        ...labelSlotProps,
        input: {
            ...labelSlotProps.input,
            endAdornment: (
                <InputAdornment position="end">
                    <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        edge="end"
                    >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                </InputAdornment>
            ),
        },
    };

    const done = result?.severity === 'success';

    return (
        <AuthShell
            brandTitle="Set a new password"
            brandSubtitle="Choose a new password for your account. You will use it the next time you log in."
            formTitle="New password"
            formSubtitle={`Use at least ${MIN_LENGTH} characters.`}
            onSubmit={handleSubmit}
        >
            {!token ? (
                <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
                    This reset link is missing or broken. Please ask for a new one.
                </Alert>
            ) : (
                <>
                    {result && (
                        <Alert severity={result.severity} sx={{ mt: 2 }}>
                            {result.message}
                        </Alert>
                    )}

                    <TextField
                        label="New password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder={`At least ${MIN_LENGTH} characters`}
                        value={formData.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                        margin="normal"
                        sx={fieldSx}
                        slotProps={passwordSlotProps}
                        disabled={done}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Confirm new password"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Type it again"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                        margin="normal"
                        sx={{ ...fieldSx, mb: 2 }}
                        slotProps={passwordSlotProps}
                        disabled={done}
                        fullWidth
                        required
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        loading={loading}
                        disabled={done}
                        startIcon={<LockResetIcon />}
                        sx={primaryBtnSx}
                    >
                        Save new password
                    </Button>
                </>
            )}

            <Divider sx={{ my: { xs: 2, md: 3 } }}>or</Divider>

            <Button
                variant="outlined"
                size="large"
                startIcon={<ArrowBackIcon />}
                onClick={() => router.push(token ? '/login' : '/forgot-password')}
                sx={secondaryBtnSx}
            >
                {token ? 'Back to log in' : 'Ask for a new link'}
            </Button>
        </AuthShell>
    );
};

export default ResetPassword;
