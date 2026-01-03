"use server";

import { executeGraphQL } from "@/lib/graphql";
import {
	TokenCreateDocument,
	AccountRegisterDocument,
	RequestPasswordResetDocument,
	SetPasswordDocument,
	ConfirmAccountDocument,
} from "@/gql/graphql";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function loginAction(formData: FormData, rememberMe: boolean) {
	const email = formData.get("email")?.toString();
	const password = formData.get("password")?.toString();

	if (!email || !password) {
		return { errors: ["Email and password are required"] };
	}

	try {
		const { tokenCreate } = await executeGraphQL(TokenCreateDocument, {
			variables: { email, password },
			cache: "no-store",
		});

		if (tokenCreate?.errors && tokenCreate.errors.length > 0) {
			return {
				errors: tokenCreate.errors.map((error) => error.message || "Login failed"),
			};
		}

		if (!tokenCreate?.token) {
			return { errors: ["Login failed. Please try again."] };
		}

		// Set auth cookies
		const cookieStore = await cookies();

		if (tokenCreate.token) {
			cookieStore.set("token", tokenCreate.token, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: rememberMe ? 30 * 24 * 60 * 60 : undefined, // 30 days if remember me
			});
		}

		if (tokenCreate.refreshToken) {
			cookieStore.set("refreshToken", tokenCreate.refreshToken, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: 30 * 24 * 60 * 60, // 30 days
			});
		}

		// Successful login - redirect to account page
		redirect("/channel-pln/account");
	} catch (error) {
		// Check if it's a redirect (which throws in Next.js)
		if (error instanceof Error && error.message === "NEXT_REDIRECT") {
			throw error;
		}
		console.error("Login error:", error);
		return { errors: ["Invalid email or password. Please try again."] };
	}
}

export async function registerAction(formData: FormData) {
	const email = formData.get("email")?.toString();
	const password = formData.get("password")?.toString();
	const confirmPassword = formData.get("confirmPassword")?.toString();
	const firstName = formData.get("firstName")?.toString();
	const lastName = formData.get("lastName")?.toString();

	// Validation
	if (!email || !password || !confirmPassword || !firstName || !lastName) {
		return { errors: ["All fields are required"] };
	}

	if (password !== confirmPassword) {
		return { errors: ["Passwords do not match"] };
	}

	if (password.length < 8) {
		return { errors: ["Password must be at least 8 characters long"] };
	}

	try {
		const { accountRegister } = await executeGraphQL(AccountRegisterDocument, {
			variables: {
				input: {
					email,
					password,
					firstName,
					lastName,
					channel: "channel-pln",
					redirectUrl: `${process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}/channel-pln/verify-email`,
				},
			},
			cache: "no-store",
		});

		if (accountRegister?.errors && accountRegister.errors.length > 0) {
			return {
				errors: accountRegister.errors.map((error) => error.message || "Registration failed"),
			};
		}

		// Auto-login after successful registration
		const { tokenCreate } = await executeGraphQL(TokenCreateDocument, {
			variables: { email, password },
			cache: "no-store",
		});

		if (tokenCreate?.token) {
			const cookieStore = await cookies();
			cookieStore.set("token", tokenCreate.token, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});
			if (tokenCreate.refreshToken) {
				cookieStore.set("refreshToken", tokenCreate.refreshToken, {
					httpOnly: true,
					secure: process.env.NODE_ENV === "production",
					sameSite: "lax",
					maxAge: 30 * 24 * 60 * 60,
				});
			}
			redirect("/channel-pln/account");
		}

		// If auto-login fails, redirect to login page
		redirect("/channel-pln/login");
	} catch (error) {
		// Check if it's a redirect
		if (error instanceof Error && error.message === "NEXT_REDIRECT") {
			throw error;
		}
		console.error("Registration error:", error);
		return { errors: ["Registration failed. Please try again."] };
	}
}

export async function logoutAction() {
	try {
		const cookieStore = await cookies();
		cookieStore.delete("token");
		cookieStore.delete("refreshToken");
		cookieStore.delete("rememberMe");

		redirect("/channel-pln/");
	} catch (error) {
		if (error instanceof Error && error.message === "NEXT_REDIRECT") {
			throw error;
		}
		console.error("Logout error:", error);
		return { errors: ["Logout failed. Please try again."] };
	}
}

export async function requestPasswordResetAction(formData: FormData) {
	const email = formData.get("email")?.toString();

	if (!email) {
		return { errors: ["Email is required"] };
	}

	try {
		const { requestPasswordReset } = await executeGraphQL(RequestPasswordResetDocument, {
			variables: {
				email,
				redirectUrl: `${process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}/channel-pln/reset-password`,
				channel: "channel-pln",
			},
			cache: "no-store",
		});

		if (requestPasswordReset?.errors && requestPasswordReset.errors.length > 0) {
			return {
				errors: requestPasswordReset.errors.map((error) => error.message || "Reset request failed"),
			};
		}

		return { success: true };
	} catch (error) {
		console.error("Password reset request error:", error);
		return { errors: ["Failed to send password reset email. Please try again."] };
	}
}

export async function resetPasswordAction(formData: FormData, token: string, email: string) {
	const password = formData.get("password")?.toString();
	const confirmPassword = formData.get("confirmPassword")?.toString();

	if (!password || !confirmPassword) {
		return { errors: ["All fields are required"] };
	}

	if (password !== confirmPassword) {
		return { errors: ["Passwords do not match"] };
	}

	if (password.length < 8) {
		return { errors: ["Password must be at least 8 characters long"] };
	}

	try {
		const { setPassword } = await executeGraphQL(SetPasswordDocument, {
			variables: { token, email, password },
			cache: "no-store",
		});

		if (setPassword?.errors && setPassword.errors.length > 0) {
			return {
				errors: setPassword.errors.map((error) => error.message || "Password reset failed"),
			};
		}

		redirect("/channel-pln/login");
	} catch (error) {
		if (error instanceof Error && error.message === "NEXT_REDIRECT") {
			throw error;
		}
		console.error("Password reset error:", error);
		return { errors: ["Failed to reset password. Please try again."] };
	}
}

export async function verifyEmailAction(token: string, email: string) {
	try {
		const { confirmAccount } = await executeGraphQL(ConfirmAccountDocument, {
			variables: { email, token },
			cache: "no-store",
		});

		if (confirmAccount?.errors && confirmAccount.errors.length > 0) {
			return {
				errors: confirmAccount.errors.map((error) => error.message || "Verification failed"),
			};
		}

		return { success: true };
	} catch (error) {
		console.error("Email verification error:", error);
		return { errors: ["Failed to verify email. The link may have expired."] };
	}
}
