import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import ProfileScreen from "../src/features/auth/ProfileScreen";
import { useAuth } from "../src/features/auth/AuthContext";

jest.mock("../src/features/auth/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockEditProfile = jest.fn();
const mockRefreshProfile = jest.fn();
const mockLogout = jest.fn();
const mockBack = jest.fn();

const mockUseAuth = useAuth as jest.Mock;

const testUser = {
  id: "usr_test123",
  name: "Test Citizen",
  email: "citizen@example.com",
  role: "citizen",
};

const defaultAuth = {
  user: testUser,
  loading: false,
  error: "",
  editProfile: mockEditProfile,
  refreshProfile: mockRefreshProfile,
  logout: mockLogout,
};

describe("ProfileScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockEditProfile.mockResolvedValue(undefined);
    mockRefreshProfile.mockResolvedValue(undefined);
    mockLogout.mockResolvedValue(undefined);

    mockUseAuth.mockReturnValue(defaultAuth);
  });

  it("displays citizen profile details", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    expect(screen.getByText("My Profile")).toBeTruthy();

    expect(
      screen.getByLabelText("Full name").props.value
    ).toBe("Test Citizen");

    expect(
      screen.getByLabelText("Email address").props.value
    ).toBe("citizen@example.com");

    expect(
      screen.getByLabelText("Account role").props.value
    ).toBe("citizen");
  });

  it("enables name editing", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Edit Profile")
    );

    expect(
      screen.getByLabelText("Full name").props.editable
    ).toBe(true);

    expect(
      screen.getByLabelText("Email address").props.editable
    ).toBe(false);

    expect(
      screen.getByLabelText("Account role").props.editable
    ).toBe(false);
  });

  it("rejects empty name", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Edit Profile")
    );

    await fireEvent.changeText(
      screen.getByLabelText("Full name"),
      ""
    );

    await fireEvent.press(
      screen.getByText("Save Changes")
    );

    expect(
      screen.getByText("Name cannot be empty.")
    ).toBeTruthy();

    expect(mockEditProfile).not.toHaveBeenCalled();
  });

  it("saves updated profile name", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Edit Profile")
    );

    await fireEvent.changeText(
      screen.getByLabelText("Full name"),
      " Updated Citizen "
    );

    await fireEvent.press(
      screen.getByText("Save Changes")
    );

    await waitFor(() => {
      expect(mockEditProfile).toHaveBeenCalledWith({
        name: "Updated Citizen",
      });

      expect(
        screen.getByText("Profile updated successfully.")
      ).toBeTruthy();
    });
  });

  it("cancels profile editing", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Edit Profile")
    );

    await fireEvent.changeText(
      screen.getByLabelText("Full name"),
      "Changed Name"
    );

    await fireEvent.press(
      screen.getByText("Cancel")
    );

    expect(
      screen.getByLabelText("Full name").props.value
    ).toBe("Test Citizen");

    expect(
      screen.getByLabelText("Full name").props.editable
    ).toBe(false);

    expect(mockEditProfile).not.toHaveBeenCalled();
  });

  it("refreshes profile", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Refresh Profile")
    );

    expect(mockRefreshProfile).toHaveBeenCalledTimes(1);
  });

  it("calls logout", async () => {
    await render(
      <ProfileScreen onBack={mockBack} />
    );

    await fireEvent.press(
      screen.getByText("Logout")
    );

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it("displays unavailable profile", async () => {
    mockUseAuth.mockReturnValue({
      ...defaultAuth,
      user: null,
    });

    await render(
      <ProfileScreen onBack={mockBack} />
    );

    expect(
      screen.getByText("Profile unavailable")
    ).toBeTruthy();

    expect(
      screen.getByText(
        "Please sign in to access your profile."
      )
    ).toBeTruthy();
  });

  it("displays profile errors", async () => {
    mockUseAuth.mockReturnValue({
      ...defaultAuth,
      error: "Unable to update profile.",
    });

    await render(
      <ProfileScreen onBack={mockBack} />
    );

    expect(
      screen.getByText("Unable to update profile.")
    ).toBeTruthy();
  });

  it("prevents editing and logout while loading", async () => {
    mockUseAuth.mockReturnValue({
      ...defaultAuth,
      loading: true,
    });

    await render(
      <ProfileScreen onBack={mockBack} />
    );

    expect(
      screen.getByLabelText("Full name").props.editable
    ).toBe(false);

    await fireEvent.press(
      screen.getByText("Edit Profile")
    );

    await fireEvent.press(
      screen.getByText("Logout")
    );

    expect(
      screen.queryByText("Save Changes")
    ).toBeNull();

    expect(mockLogout).not.toHaveBeenCalled();
  });
});