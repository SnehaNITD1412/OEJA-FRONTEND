import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../../icons"; // Assuming you have these icons
import Label from "../form/Label"; // Assuming you have these custom components
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";

export default function SignInForm() {
    // --- State to manage form inputs ---
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    
    // Hook for redirecting the user after login
    const navigate = useNavigate();

    // --- Function to handle form submission ---
    const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault(); // Stop the form from causing a page reload

        if (!email || !password) {
            alert("Please enter both email and password.");
            return;
        }

        try {
            const API_BASE = import.meta.env.VITE_API_URL || '/api';
            // Use fetch to send the login data to your backend API
            const response = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                mode: 'cors',
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            let data: any = {};
            try {
                data = await response.json();
            } catch {}

            if (!response.ok) {
                // If the backend returns an error (e.g., invalid credentials)
                throw new Error(data.error || 'Login failed');
            }

            // --- Handle Successful Login ---
            if (data.success && data.token) {
                // 1. Save the authentication token to localStorage
                // This keeps the user logged in across page reloads
                localStorage.setItem('accessToken', data.token);

                // 2. Check if the doctor's profile is complete from the response
                const { isProfileComplete } = data.user;

                if (isProfileComplete) {
                    // If profile is complete, redirect to the main dashboard
                    navigate('/');
                } else {
                    // If profile is not complete, redirect to the profile completion form
                    navigate('/complete-profile');
                }
            }

        } catch (error) {
            console.error('Login failed:', error);
            const message = (error instanceof TypeError)
                ? 'Cannot reach server. Make sure the backend (port 5000) is running and CORS is enabled.'
                : (error as any)?.message || 'Login failed';
            alert(`Login failed: ${message}`);
        }
    };

    return (
        <div className="flex flex-col flex-1">
            <div className="w-full max-w-md pt-10 mx-auto">
                <Link
                    to="/"
                    className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                    <ChevronLeftIcon className="size-5" />
                    Back to Home
                </Link>
            </div>

            <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                <div>
                    <div className="mb-5 sm:mb-8">
                        <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                            Doctor Login
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Please enter your email and password to continue.
                        </p>
                    </div>

                    <div>
                        {/* ... (Your Google/Apple sign in buttons if any) ... */}

                        <form onSubmit={handleLogin}> {/* Connect the handler to the form's onSubmit event */}
                            <div className="space-y-6">
                                <div>
                                    <Label>
                                        Email Address <span className="text-error-500">*</span>
                                    </Label>
                                    <Input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label>
                                        Password <span className="text-error-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                        <span
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                                        >
                                            {showPassword ? (
                                                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            ) : (
                                                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Checkbox checked={isChecked} onChange={setIsChecked} />
                                        <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                                            Keep me logged in
                                        </span>
                                    </div>
                                    <Link
                                        to="/reset-password"
                                        className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                <div>
                                    <Button type="submit" className="w-full" size="sm">
                                        Login
                                    </Button>
                                </div>
                            </div>
                        </form>

                        <div className="mt-5">
                            <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                                Don&apos;t have an account?{" "}
                                <Link
                                    to="/signup"
                                    className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                                >
                                    Sign Up
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
