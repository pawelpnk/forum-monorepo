import { render, screen } from "@testing-library/react-native";
import App from "./App";

test("renders header", () => {
  render(<App />);
  expect(screen.getByText("Mobile (Expo)")).toBeTruthy();
});
