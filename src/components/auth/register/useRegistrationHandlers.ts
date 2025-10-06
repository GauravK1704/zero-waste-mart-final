import { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { registerSchema } from '@/components/auth/schemas/registerSchema';

export const useRegistrationHandlers = () => {
  const { register, googleLogin, phoneLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const navigate = useNavigate();

  // Fix the buyer form submission handler to not return a function
  const onSubmitBuyer = async (values: z.infer<typeof registerSchema>) => {
    try {
      setIsLoading(true);
      if (!captchaValue) {
        toast.error("Please complete the captcha verification");
        setIsLoading(false);
        return;
      }
      await register({
        email: values.email,
        password: values.password,
        firstName: (values as any).name?.split(' ')[0] || (values as any).name || '',
        lastName: (values as any).name?.split(' ').slice(1).join(' ') || ''
      });
      toast.success("Registration successful! Please check your email to verify your account.");
      navigate('/marketplace');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || "Something went wrong during registration");
    } finally {
      setIsLoading(false);
    }
  };

  // Fix the seller form submission handler to not return a function
  const onSubmitSeller = async (values: z.infer<typeof registerSchema>) => {
    try {
      setIsLoading(true);
      if (!captchaValue) {
        toast.error("Please complete the captcha verification");
        setIsLoading(false);
        return;
      }
      await register({
        email: values.email,
        password: values.password,
        firstName: (values as any).name?.split(' ')[0] || (values as any).name || '',
        lastName: (values as any).name?.split(' ').slice(1).join(' ') || '',
        businessName: (values as any).businessName,
        businessType: (values as any).businessType as 'retailer' | 'distributor' | 'manufacturer' | 'individual',
        isSeller: true
      });
      toast.success("Seller registration successful! Please check your email to verify your account.");
      navigate('/seller/dashboard');
    } catch (error: any) {
      console.error('Seller registration error:', error);
      toast.error(error.message || "Something went wrong during registration");
    } finally {
      setIsLoading(false);
    }
  };

  // Phone registration returns a handler function for usage in the UI
  const handlePhoneRegistration = (accountType: 'buyer' | 'seller') => 
    async (phoneNumber: string) => {
      try {
        setIsLoading(true);
        await phoneLogin(phoneNumber, accountType);
        toast.success("OTP sent to your phone. Please verify to complete registration.");
      } catch (error: any) {
        toast.error(error.message || "Failed to send OTP");
      } finally {
        setIsLoading(false);
      }
    };

  // Google login returns a handler function for usage in the UI
  const handleGoogleLogin = (accountType: 'buyer' | 'seller') => 
    async () => {
      try {
        setIsLoading(true);
        await googleLogin(accountType);
      } catch (error: any) {
        toast.error(error.message || "Failed to authenticate with Google");
      } finally {
        setIsLoading(false); 
      }
    };

  return {
    isLoading,
    captchaValue,
    setCaptchaValue,
    onSubmitBuyer,
    onSubmitSeller,
    handlePhoneRegistration,
    handleGoogleLogin
  };
};
