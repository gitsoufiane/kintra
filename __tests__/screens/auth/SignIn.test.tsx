import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import SignIn from "@/app/auth/sign-in";

// Mock the auth store
const mockSignIn = jest.fn();
jest.mock("@/stores/authStore", () => ({
  useAuthStore: (selector: (state: { signIn: typeof mockSignIn }) => unknown) =>
    selector({ signIn: mockSignIn }),
}));

// Mock Alert
jest.spyOn(Alert, "alert");

// Reset mocks before each test
beforeEach(() => {
  mockSignIn.mockReset();
  mockSignIn.mockResolvedValue({ error: null });
  (Alert.alert as jest.Mock).mockClear();
});

describe("SignIn Screen", () => {
  describe("rendering", () => {
    it("renders sign in form", () => {
      const { getByText, getByPlaceholderText } = render(<SignIn />);

      expect(getByText("Welcome back")).toBeTruthy();
      expect(getByText("Sign in to your account")).toBeTruthy();
      expect(getByText("Email")).toBeTruthy();
      expect(getByText("Password")).toBeTruthy();
      expect(getByPlaceholderText("email@example.com")).toBeTruthy();
      expect(getByPlaceholderText("Enter your password")).toBeTruthy();
      expect(getByText("Sign In")).toBeTruthy();
    });

    it("renders sign up link", () => {
      const { getByText } = render(<SignIn />);

      expect(getByText("Don't have an account?")).toBeTruthy();
      expect(getByText("Sign up")).toBeTruthy();
    });
  });

  describe("validation", () => {
    it("shows validation errors for empty fields", async () => {
      const { getByText, findByText } = render(<SignIn />);

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      // Wait for validation errors
      expect(await findByText("Invalid email address")).toBeTruthy();
      expect(
        await findByText("Password must be at least 6 characters"),
      ).toBeTruthy();

      // signIn should not be called
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("shows error for invalid email", async () => {
      const { getByText, getByPlaceholderText, findByText } = render(
        <SignIn />,
      );

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "invalid-email");
      fireEvent.changeText(passwordInput, "password123");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      expect(await findByText("Invalid email address")).toBeTruthy();
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it("shows error for short password", async () => {
      const { getByText, getByPlaceholderText, findByText } = render(
        <SignIn />,
      );

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "test@example.com");
      fireEvent.changeText(passwordInput, "12345");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      expect(
        await findByText("Password must be at least 6 characters"),
      ).toBeTruthy();
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  describe("form submission", () => {
    it("submits form with valid data", async () => {
      const { getByText, getByPlaceholderText } = render(<SignIn />);

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "test@example.com");
      fireEvent.changeText(passwordInput, "password123");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith(
          "test@example.com",
          "password123",
        );
      });
    });

    it("shows loading state while signing in", async () => {
      // Make signIn hang to observe loading state
      mockSignIn.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve({ error: null }), 100),
          ),
      );

      const { getByText, getByPlaceholderText, queryByText } = render(
        <SignIn />,
      );

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "test@example.com");
      fireEvent.changeText(passwordInput, "password123");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      // Should show loading text
      await waitFor(() => {
        expect(queryByText("Signing in...")).toBeTruthy();
      });
    });

    it("shows alert on sign in error", async () => {
      mockSignIn.mockResolvedValue({
        error: { message: "Invalid credentials" },
      });

      const { getByText, getByPlaceholderText } = render(<SignIn />);

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "test@example.com");
      fireEvent.changeText(passwordInput, "password123");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          "Error",
          "Invalid credentials",
        );
      });
    });

    it("does not show alert on successful sign in", async () => {
      mockSignIn.mockResolvedValue({ error: null });

      const { getByText, getByPlaceholderText } = render(<SignIn />);

      const emailInput = getByPlaceholderText("email@example.com");
      const passwordInput = getByPlaceholderText("Enter your password");

      fireEvent.changeText(emailInput, "test@example.com");
      fireEvent.changeText(passwordInput, "password123");

      const signInButton = getByText("Sign In");
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });

      expect(Alert.alert).not.toHaveBeenCalled();
    });
  });
});
