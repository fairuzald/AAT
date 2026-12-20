import { CheckCircle, Mail, XCircle } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { postApiAuthVerifyEmail } from '../../../sdk/auth/sdk.gen';
import { Button } from '../../components/ui/button';
import { H2, Typography } from '../../components/ui/typography/index';
import { safeApiCall } from '../../lib/api';

type VerificationStatus = 'verifying' | 'success' | 'error';

export const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const hasRun = useRef(false);

  useEffect(() => {
    async function verifyEmail() {
      if (!token) {
        setStatus('error');
        setErrorMessage('No verification token provided.');
        return;
      }

      if (hasRun.current) return;
      hasRun.current = true;

      await safeApiCall(postApiAuthVerifyEmail({ body: { token } }), {
        silent: true,
        onSuccess: () => {
          setStatus('success');
          setTimeout(() => {
            navigate('/login');
          }, 3000); // Wait 3s so user can see success message
        },
        onError: error => {
          setStatus('error');
          let capturedError = '';
          if (
            error &&
            typeof error === 'object' &&
            'message' in error &&
            typeof error.message === 'string'
          ) {
            capturedError = error.message;
          }
          setErrorMessage(
            capturedError || 'The verification link is invalid or has expired.'
          );
        },
      });
    }

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] font-sans p-4">
      <div className="relative z-10 flex flex-col items-center w-full max-w-md bg-white p-8 rounded-[24px] shadow-xl">
        <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
          <div
            className={`p-6 rounded-full flex items-center justify-center z-10 border border-slate-50 transition-colors duration-500 ${
              status === 'success'
                ? 'bg-green-50'
                : status === 'error'
                ? 'bg-red-50'
                : 'bg-primary/5'
            }`}
          >
            {status === 'verifying' && (
              <Mail className="w-10 h-10 text-primary animate-pulse" />
            )}
            {status === 'success' && (
              <CheckCircle className="w-10 h-10 text-green-600" />
            )}
            {status === 'error' && (
              <XCircle className="w-10 h-10 text-red-600" />
            )}
          </div>
          {status === 'verifying' && (
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-primary/30 border-l-transparent animate-spin" />
          )}
        </div>

        <H2
          align="center"
          className="font-bold text-slate-900 tracking-tight mb-4 text-2xl"
        >
          {status === 'verifying' && 'Verifying Email'}
          {status === 'success' && 'Email Verified!'}
          {status === 'error' && 'Verification Failed'}
        </H2>

        <div className="flex flex-col items-center justify-center w-full text-center">
          {status === 'verifying' && (
            <Typography
              align="center"
              level="base"
              className="text-muted-foreground font-medium uppercase tracking-widest animate-pulse"
            >
              Please wait...
            </Typography>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Typography
                align="center"
                level="base"
                className="text-muted-foreground mb-6"
              >
                Your email has been successfully verified. You can now log in to
                your account.
              </Typography>
              <Link to="/login">
                <Button className="px-8 rounded-full">Go to Login</Button>
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Typography
                align="center"
                level="base"
                className="text-red-500 font-medium"
              >
                {errorMessage}
              </Typography>
              <div className="flex gap-4 justify-center">
                <Link to="/register">
                  <Button variant="outline" className="px-6 rounded-full">
                    Register Again
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="px-6 rounded-full">Go to Login</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
