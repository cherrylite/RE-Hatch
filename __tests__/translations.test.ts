import { getTranslations } from "../src/i18n/translations";

describe("translations", () => {
  it("returns English strings", () => {
    expect(getTranslations("en").appTitle).toBe("Odia Calculator");
  });

  it("returns Odia strings", () => {
    expect(getTranslations("or").languageLabel).toBe("ଭାଷା");
  });
});
