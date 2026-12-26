import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import LoginScreen from "../src/features/auth/LoginScreen";
import { useAuth } from "../src/features/auth/AuthContext";

jest.mock("../src/features/auth/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockLogin = jest.fn();
const mockRegister = jest.fn();

const mockUseAuth = useAuth as jest.Mock;

describe("LoginScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockLogin.mockResolvedValue(undefined);

    mockUseAuth.mockReturnValue({
      login: mockLogin,
      loading: false,
      error: "",
    });
  });

  it("renders the login screen", async () => {
    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    expect(screen.getByText("Welcome Back")).toBeTruthy();
    expect(screen.getByLabelText("Email address")).toBeTruthy();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByText("Sign In")).toBeTruthy();
  });

  it("validates empty fields", async () => {
    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    await fireEvent.press(screen.getByText("Sign In"));

    expect(
      screen.getByText("Please enter email and password.")
    ).toBeTruthy();

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("rejects invalid email", async () => {
    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    await fireEvent.changeText(
      screen.getByLabelText("Email address"),
      "citizen123"
    );

    await fireEvent.changeText(
      screen.getByLabelText("Password"),
      "CitizenTest123!"
    );

    await fireEvent.press(screen.getByText("Sign In"));

    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeTruthy();

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("submits valid login credentials", async () => {
    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    await fireEvent.changeText(
      screen.getByLabelText("Email address"),
      "Citizen@example.com"
    );

    await fireEvent.changeText(
      screen.getByLabelText("Password"),
      "CitizenTest123!"
    );

    await fireEvent.press(screen.getByText("Sign In"));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "citizen@example.com",
        password: "CitizenTest123!",
      });
    });
  });

  it("displays authentication errors", async () => {
    mockUseAuth.mockReturnValue({
      login: mockLogin,
      loading: false,
      error: "Invalid email or password.",
    });

    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    expect(
      screen.getByText("Invalid email or password.")
    ).toBeTruthy();
  });

  it("disables input while loading", async () => {
    mockUseAuth.mockReturnValue({
      login: mockLogin,
      loading: true,
      error: "",
    });

    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    expect(
      screen.getByLabelText("Email address").props.editable
    ).toBe(false);

    expect(
      screen.getByLabelText("Password").props.editable
    ).toBe(false);

    expect(screen.queryByText("Sign In")).toBeNull();
  });

  it("opens the registration screen", async () => {
    await render(
      <LoginScreen onRegister={mockRegister} />
    );

    await fireEvent.press(
      screen.getByText("Create Account")
    );

    expect(mockRegister).toHaveBeenCalledTimes(1);
  });
});