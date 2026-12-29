import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react-native";

import type { ReactNode } from "react";

import {
  AuthProvider,
  useAuth,
} from "../src/features/auth/AuthContext";

import {
  loginCitizen,
  registerCitizen,
  getProfile,
  updateProfile,
} from "../src/features/auth/authApi";

import {
  saveToken,
  getToken,
  removeToken,
} from "../src/features/auth/session";

import { ApiError } from "../src/lib/api";

jest.mock("../src/features/auth/authApi", () => ({
  loginCitizen: jest.fn(),
  registerCitizen: jest.fn(),
  getProfile: jest.fn(),
  updateProfile: jest.fn(),
}));

jest.mock("../src/features/auth/session", () => ({
  saveToken: jest.fn(),
  getToken: jest.fn(),
  removeToken: jest.fn(),
}));

const mockLogin = loginCitizen as jest.Mock;
const mockRegister = registerCitizen as jest.Mock;
const mockGetProfile = getProfile as jest.Mock;
const mockUpdateProfile = updateProfile as jest.Mock;

const mockSaveToken = saveToken as jest.Mock;
const mockGetToken = getToken as jest.Mock;
const mockRemoveToken = removeToken as jest.Mock;

const testUser = {
  id: "usr_test123",
  name: "Test Citizen",
  email: "citizen@example.com",
  role: "citizen",
};

const testToken = "test-access-token";

const authResponse = {
  user: testUser,
  access_token: testToken,
  token_type: "bearer",
};

function wrapper({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}

function expiredError() {
  return Object.assign(
    Object.create(ApiError.prototype),
    {
      message: "Unauthorized",
      statusCode: 401,
    }
  );
}

async function setup() {
  const hook = await renderHook(
    () => useAuth(),
    { wrapper }
  );

  await waitFor(() => {
    expect(hook.result.current.loading).toBe(false);
  });

  return hook;
}

describe("AuthContext", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    mockGetToken.mockResolvedValue(null);
    mockSaveToken.mockResolvedValue(undefined);
    mockRemoveToken.mockResolvedValue(undefined);

    mockLogin.mockResolvedValue(authResponse);
    mockRegister.mockResolvedValue(authResponse);
    mockGetProfile.mockResolvedValue(testUser);
  });

  it("starts without an authenticated session", async () => {
    const { result } = await setup();

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("creates and saves a login session", async () => {
    const { result } = await setup();

    const credentials = {
      email: "citizen@example.com",
      password: "CitizenTest123!",
    };

    await act(async () => {
      await result.current.login(credentials);
    });

    expect(mockLogin).toHaveBeenCalledWith(credentials);
    expect(mockSaveToken).toHaveBeenCalledWith(testToken);
    expect(result.current.user).toEqual(testUser);
    expect(result.current.token).toBe(testToken);
  });

  it("creates a registration session", async () => {
    const { result } = await setup();

    const payload = {
      name: "Test Citizen",
      email: "citizen@example.com",
      password: "CitizenTest123!",
    };

    await act(async () => {
      await result.current.register(payload);
    });

    expect(mockRegister).toHaveBeenCalledWith(payload);
    expect(mockSaveToken).toHaveBeenCalledWith(testToken);
    expect(result.current.user).toEqual(testUser);
    expect(result.current.token).toBe(testToken);
  });

  it("restores a saved session", async () => {
    mockGetToken.mockResolvedValue(testToken);

    const { result } = await setup();

    expect(mockGetProfile).toHaveBeenCalledWith(testToken);
    expect(result.current.user).toEqual(testUser);
    expect(result.current.token).toBe(testToken);
  });

  it("removes the token during logout", async () => {
    mockGetToken.mockResolvedValue(testToken);

    const { result } = await setup();

    await act(async () => {
      await result.current.logout();
    });

    expect(mockRemoveToken).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it("clears an expired saved session", async () => {
    mockGetToken.mockResolvedValue(testToken);

    mockGetProfile.mockRejectedValue(expiredError());

    const { result } = await setup();

    expect(mockRemoveToken).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();

    expect(result.current.error).toBe(
      "Session expired. Please sign in again."
    );
  });

  it("preserves the saved token on network failure", async () => {
    mockGetToken.mockResolvedValue(testToken);

    mockGetProfile.mockRejectedValue(
      new Error("Network connection failed.")
    );

    const { result } = await setup();

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();

    expect(result.current.error).toBe(
      "Network connection failed."
    );

    expect(mockRemoveToken).not.toHaveBeenCalled();
  });

  it("updates the authenticated profile", async () => {
    mockGetToken.mockResolvedValue(testToken);

    const updatedUser = {
      ...testUser,
      name: "Updated Citizen",
    };

    mockUpdateProfile.mockResolvedValue(updatedUser);

    const { result } = await setup();

    await act(async () => {
      await result.current.editProfile({
        name: "Updated Citizen",
      });
    });

    expect(mockUpdateProfile).toHaveBeenCalledWith(
      testToken,
      { name: "Updated Citizen" }
    );

    expect(result.current.user).toEqual(updatedUser);
  });

  it("handles invalid login credentials", async () => {
    mockLogin.mockRejectedValue(
      new Error("Invalid email or password.")
    );

    const { result } = await setup();

    await act(async () => {
      await expect(
        result.current.login({
          email: "citizen@example.com",
          password: "WrongPassword123!",
        })
      ).rejects.toThrow("Invalid email or password.");
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.loading).toBe(false);

    expect(result.current.error).toBe(
      "Invalid email or password."
    );

    expect(mockSaveToken).not.toHaveBeenCalled();
  });
});