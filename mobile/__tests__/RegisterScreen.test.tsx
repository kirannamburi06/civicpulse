import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import RegisterScreen from "../src/features/auth/RegisterScreen";
import { useAuth } from "../src/features/auth/AuthContext";

jest.mock("../src/features/auth/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockRegister = jest.fn();
const mockLogin = jest.fn();
const mockUseAuth = useAuth as jest.Mock;

async function fillForm(
  name = "Test Citizen",
  email = "citizen@example.com",
  password = "CitizenTest123!",
  confirmPassword = "CitizenTest123!"
) {
  await fireEvent.changeText(
    screen.getByLabelText("Full name"),
    name
  );

  await fireEvent.changeText(
    screen.getByLabelText("Email address"),
    email
  );

  await fireEvent.changeText(
    screen.getByLabelText("Password"),
    password
  );

  await fireEvent.changeText(
    screen.getByLabelText("Confirm password"),
    confirmPassword
  );
}

async function submitForm() {
  await fireEvent.press(
    screen.getByRole("button", {
      name: "Create Account",
    })
  );
}

describe("RegisterScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockRegister.mockResolvedValue(undefined);

    mockUseAuth.mockReturnValue({
      register: mockRegister,
      loading: false,
      error: "",
    });
  });

  it("renders the registration screen", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    expect(screen.getByLabelText("Full name")).toBeTruthy();
    expect(screen.getByLabelText("Email address")).toBeTruthy();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByLabelText("Confirm password")).toBeTruthy();
  });

  it("validates empty fields", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await submitForm();

    expect(
      screen.getByText("Please fill in all fields.")
    ).toBeTruthy();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects invalid email", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await fillForm("Test Citizen", "invalidemail");

    await submitForm();

    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeTruthy();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects short passwords", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await fillForm(
      "Test Citizen",
      "citizen@example.com",
      "12345",
      "12345"
    );

    await submitForm();

    expect(
      screen.getByText(
        "Password must contain at least 12 characters."
      )
    ).toBeTruthy();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects mismatched passwords", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await fillForm(
      "Test Citizen",
      "citizen@example.com",
      "CitizenTest123!",
      "DifferentPass123!"
    );

    await submitForm();

    expect(
      screen.getByText("Passwords do not match.")
    ).toBeTruthy();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("submits valid registration details", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await fillForm(
      " Test Citizen ",
      "Citizen@example.com"
    );

    await submitForm();

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: "Test Citizen",
        email: "citizen@example.com",
        password: "CitizenTest123!",
      });
    });
  });

  it("displays duplicate account errors", async () => {
    mockUseAuth.mockReturnValue({
      register: mockRegister,
      loading: false,
      error: "Account already exists.",
    });

    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    expect(
      screen.getByText("Account already exists.")
    ).toBeTruthy();
  });

  it("disables input while loading", async () => {
    mockUseAuth.mockReturnValue({
      register: mockRegister,
      loading: true,
      error: "",
    });

    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    expect(
      screen.getByLabelText("Full name").props.editable
    ).toBe(false);

    expect(
      screen.getByLabelText("Email address").props.editable
    ).toBe(false);

    expect(
      screen.getByLabelText("Password").props.editable
    ).toBe(false);

    expect(
      screen.getByLabelText("Confirm password").props.editable
    ).toBe(false);

    expect(
      screen.queryByRole("button", {
        name: "Create Account",
      })
    ).toBeNull();
  });

  it("navigates back to login", async () => {
    await render(
      <RegisterScreen onLogin={mockLogin} />
    );

    await fireEvent.press(
      screen.getByText("Sign In")
    );

    expect(mockLogin).toHaveBeenCalledTimes(1);
  });
});